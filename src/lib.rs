//! Review: numbered remarks on layers kept as FigCraft annotations.
//!
//! The "Remark…" panel adds a remark to the selected layers and lists the document's remarks (a
//! pick goes to the layer; done, reopen, remove). The widget lists them on the canvas: a click on
//! a badge ticks a remark off, on a row goes to its layer, ↻ redraws it (agent/review.py clicks it).
//! The `language` command sets the interface language (the chat and agent/review.py run it).

pub mod i18n;
pub mod review;

use figcraft_plugin_sdk::{
    Event, Input, Result, Value, Widget, call, entry, json, notify, render_widget, selection, set_setting, setting,
    show_ui,
};
use i18n::{Lang, fill, tr};
use review::{Note, Remark, STATUSES, Target, View};

/// What a run works with: the interface language and the document's name for each status category.
struct Ctx {
    lang: Lang,
    names: Vec<(&'static str, String)>,
}

impl Ctx {
    /// The language is the setting, else that of the document's categories; the categories it lacks are
    /// made in that language, those it has keep their names (in either language).
    fn new() -> Result<Ctx> {
        let have = call("annotation.categories", &json!({}))?;
        let have: Vec<&str> =
            have["categories"].as_array().into_iter().flatten().filter_map(|c| c["name"].as_str()).collect();
        let lang = match setting("lang") {
            Some(v) => Lang::from_tag(v.as_str().unwrap_or_default()),
            None => have.iter().find_map(|n| review::name_lang(n)).unwrap_or_default(),
        };
        let mut names = Vec::new();
        for (key, ru, en, color) in STATUSES {
            let name = if have.contains(&ru) {
                ru
            } else if have.contains(&en) {
                en
            } else {
                let name = review::status_name(key, lang);
                call("annotation.addCategory", &json!({"name": name, "color": color}))?;
                name
            };
            names.push((key, name.to_string()));
        }
        Ok(Ctx { lang, names })
    }

    fn name(&self, key: &str) -> &str {
        self.names.iter().find(|(k, _)| *k == key).map_or("", |(_, n)| n.as_str())
    }
}

/// Every remark on every page, numbered (annotations made by hand get the next numbers).
fn load(cx: &Ctx) -> Result<Vec<Remark>> {
    let mut rs = Vec::new();
    for page in call("page.list", &json!({}))?.as_array().into_iter().flatten() {
        let (Some(id), name) = (page["id"].as_u64(), page["name"].as_str().unwrap_or_default()) else { continue };
        if page["divider"].as_bool() == Some(true) {
            continue;
        }
        for a in call("annotation.list", &json!({"page": id}))?["annotations"].as_array().into_iter().flatten() {
            let (Some(layer), Some(index)) = (a["id"].as_u64(), a["index"].as_u64()) else { continue };
            rs.push(Remark {
                page: id,
                page_name: name.into(),
                layer,
                index,
                name: a["name"].as_str().unwrap_or_default().into(),
                note: review::parse(a["label"].as_str().unwrap_or_default()),
                status: review::status_by_name(a["category"]["name"].as_str()),
            });
        }
    }
    for i in review::normalize(&mut rs) {
        save(cx, &rs[i])?;
    }
    Ok(rs)
}

fn save(cx: &Ctx, r: &Remark) -> Result<Value> {
    call(
        "annotation.edit",
        &json!({"id": r.layer, "index": r.index, "category": cx.name(r.status.unwrap_or("open")),
                                     "label": review::build(&r.note)}),
    )
}

fn go_to(r: &Remark) -> Result<()> {
    call("page.select", &json!({"id": r.page}))?;
    call("select.set", &json!({"ids": [r.layer]}))?;
    call("view.zoomSelection", &json!({}))?;
    Ok(())
}

/// The open document's name (the widget's title).
fn doc_name(lang: Lang) -> String {
    let docs = call("doc.list", &json!({})).unwrap_or(Value::Null);
    docs["documents"]
        .as_array()
        .or_else(|| docs.as_array())
        .and_then(|list| {
            list.iter().find(|d| d["current"].as_bool() == Some(true) || d["active"].as_bool() == Some(true))
        })
        .and_then(|d| d["name"].as_str().map(str::to_string))
        .unwrap_or_else(|| tr(lang, "Ревью").into())
}

// ---- widget ----

fn on_widget(cx: &Ctx, w: Widget) -> Result<Value> {
    let mut v = View::from_state(&w.state);
    let mut rs = load(cx)?;
    let find = |rs: &mut [Remark], layer, index| rs.iter_mut().position(|r| r.layer == layer && r.index == index);
    if let Some((layer, index)) = w.field.as_deref().and_then(review::field) {
        // Text edited on the canvas (its value is already the field's text; an empty one is ignored).
        let text = w.value.as_str().unwrap_or_default().trim();
        if let Some(i) = find(&mut rs, layer, index)
            && !text.is_empty()
            && rs[i].note.text != text
        {
            rs[i].note.text = text.into();
            save(cx, &rs[i])?;
        }
    } else if let Some(item) = w.menu.as_deref() {
        v.apply_menu(item, &w.value);
    } else {
        match w.target.as_deref().and_then(review::target) {
            Some(Target::ShowDone) => v.show_done = !v.show_done,
            Some(Target::Filter(f)) => v.filter = f,
            Some(Target::Toggle { layer, index }) => {
                if let Some(i) = find(&mut rs, layer, index) {
                    rs[i].status = Some(review::toggled(rs[i].status));
                    save(cx, &rs[i])?;
                }
            }
            Some(Target::Back { layer, index }) => {
                if let Some(i) = find(&mut rs, layer, index) {
                    rs[i].status = Some("open");
                    save(cx, &rs[i])?;
                }
            }
            Some(Target::Open { layer, page }) => {
                if let Some(r) = rs.iter().find(|r| r.layer == layer && r.page == page) {
                    go_to(r)?;
                }
            }
            Some(Target::Refresh) | None => {}
        }
    }
    let root = review::view(&rs, &v, &doc_name(cx.lang), cx.lang);
    render_widget(&json!({"state": v.state(), "root": root, "menu": review::menu(&v, cx.lang)}))?;
    Ok(json!({"summary": review::summary(&rs, cx.lang)}))
}

// ---- panel ----

/// The selected layers as the panel names them, and the remarks already on them.
fn selected_note(rs: &[Remark], lang: Lang) -> String {
    let ids = selection();
    let Some(first) = ids.first() else { return tr(lang, "Выделите слой на холсте").into() };
    let n = call("node.get", &json!({"id": first, "depth": 0, "fields": ["name", "type"]})).unwrap_or(Value::Null);
    let more = if ids.len() > 1 { fill(tr(lang, " и ещё {}"), &[&(ids.len() - 1)]) } else { String::new() };
    let on: Vec<String> =
        rs.iter().filter(|r| ids.contains(&r.layer)).map(|r| format!("#{}", r.note.num.unwrap_or(0))).collect();
    let on = if on.is_empty() { String::new() } else { fill(tr(lang, " · уже {}"), &[&on.join(", ")]) };
    let name = n["name"].as_str().unwrap_or("?");
    let kind = n["type"].as_str().unwrap_or("").to_lowercase();
    review::short(&fill(tr(lang, "Слой: «{}» {}{}{}"), &[&name, &kind, &more, &on]), 990)
}

fn panel(cx: &Ctx, rs: &[Remark], picked: Option<u64>, clear: bool, message: Option<String>) -> Result<Value> {
    let l = cx.lang;
    let mut text = json!({"type": "text", "name": "text", "label": tr(l, "Замечание")});
    if clear {
        text["value"] = json!("");
    }
    let mut c = vec![
        json!({"type": "note", "label": selected_note(rs, l)}),
        text,
        json!({"type": "button", "name": "add", "label": fill(tr(l, "Добавить #{}"), &[&review::next_number(rs)])}),
        json!({"type": "button", "name": "selection", "label": "↻"}),
        json!({"type": "note", "label": message.map_or_else(|| review::summary(rs, l), |m| format!("{m} · {}", review::summary(rs, l)))}),
    ];
    let current = picked.and_then(|n| rs.iter().find(|r| r.note.num == Some(n)));
    if !rs.is_empty() {
        let options: Vec<String> = review::ordered(rs).into_iter().take(60).map(review::option).collect();
        let mut list = json!({"type": "list", "name": "items", "label": tr(l, "Замечания"), "options": options});
        if let Some(r) = current {
            list["value"] = json!(review::option(r));
        }
        c.push(list);
    }
    if let Some(r) = current {
        if let Some((a, t)) = r.note.replies.last() {
            c.push(json!({"type": "note", "label": review::short(&format!("↳ {a}: {}", review::reply_text(t)), 990)}));
        }
        c.push(if review::closed(r.status) {
            json!({"type": "button", "name": "reopen", "label": tr(l, "Вернуть в работу")})
        } else {
            json!({"type": "button", "name": "done", "label": tr(l, "Готово")})
        });
        c.push(json!({"type": "button", "name": "remove", "label": tr(l, "Удалить")}));
    }
    c.push(json!({"type": "note", "label": tr(l, "SUPER+ALT+A — скопировать все открытые для агента")}));
    show_ui(&json!({"title": tr(l, "Замечание"), "controls": c}))?;
    Ok(Value::Null)
}

fn on_event(cx: &Ctx, e: Event) -> Result<Value> {
    let l = cx.lang;
    let mut rs = load(cx)?;
    let picked = e.values["items"].as_str().and_then(review::number_in);
    let at = |rs: &[Remark], n: Option<u64>| rs.iter().position(|r| n.is_some() && r.note.num == n);
    match e.control.as_str() {
        "add" => {
            let ids = selection();
            if ids.is_empty() {
                notify(tr(l, "Сначала выделите слой"));
                return panel(cx, &rs, picked, false, None);
            }
            let text = e.values["text"].as_str().unwrap_or_default().trim();
            if text.is_empty() {
                notify(tr(l, "Напишите замечание"));
                return panel(cx, &rs, picked, false, None);
            }
            let first = review::next_number(&rs);
            for (i, id) in ids.iter().enumerate() {
                let note = Note { num: Some(first + i as u64), text: text.into(), replies: vec![] };
                call("annotation.add", &json!({"id": id, "label": review::build(&note), "category": cx.name("open")}))?;
            }
            let last = first + ids.len() as u64 - 1;
            let msg = if last == first {
                fill(tr(l, "Добавлено #{}"), &[&first])
            } else {
                fill(tr(l, "Добавлено #{}–#{}"), &[&first, &last])
            };
            panel(cx, &load(cx)?, Some(last), true, Some(msg))
        }
        "items" => {
            let n = e.value.as_str().and_then(review::number_in);
            if let Some(i) = at(&rs, n) {
                go_to(&rs[i])?;
            }
            panel(cx, &rs, n, false, None)
        }
        "done" | "reopen" => {
            let mut msg = None;
            if let Some(i) = at(&rs, picked) {
                let r = &mut rs[i];
                r.status = Some(if e.control == "done" { "done" } else { "open" });
                save(cx, r)?;
                let what = if e.control == "done" {
                    tr(l, "#{} готово")
                } else {
                    tr(l, "#{} снова в работе")
                };
                msg = Some(fill(what, &[&r.note.num.unwrap_or(0)]));
            }
            panel(cx, &rs, picked, false, msg)
        }
        "remove" => {
            let mut msg = None;
            if let Some(i) = at(&rs, picked) {
                let r = rs.remove(i);
                call("annotation.remove", &json!({"id": r.layer, "index": r.index}))?;
                msg = Some(fill(tr(l, "#{} удалено"), &[&r.note.num.unwrap_or(0)]));
                rs = load(cx)?;
            }
            panel(cx, &rs, None, false, msg)
        }
        // Typing in the field, ↻ and anything else: redraw, which also names the selection anew.
        _ => panel(cx, &rs, picked, false, None),
    }
}

/// `language {lang: ru|en}`: remembered for later runs; whether it changed (the caller redraws the widgets).
fn set_language(input: &Input) -> Result<Value> {
    let lang = Lang::from_tag(input.str("lang").unwrap_or_default());
    let changed = setting("lang").and_then(|v| v.as_str().map(Lang::from_tag)) != Some(lang);
    if changed {
        set_setting("lang", &json!(lang.tag()))?;
    }
    Ok(json!({"lang": lang.tag(), "changed": changed}))
}

fn run(input: Input) -> Result<Value> {
    if input.command == "language" {
        return set_language(&input);
    }
    let cx = Ctx::new()?;
    if let Some(w) = input.widget {
        return on_widget(&cx, w);
    }
    if let Some(e) = input.event {
        return on_event(&cx, e);
    }
    panel(&cx, &load(&cx)?, None, false, None)
}

entry!(run);
