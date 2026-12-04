//! The review without FigCraft: labels, statuses and the widget's layers. Matches agent/review.py.
//!
//! A label is `#N · text` (text may run over several lines), then `↳ Author: reply` lines. The
//! status is the annotation's category, named in Russian or English: both are read.

use crate::i18n::{self, Lang, fill, tr};
use figcraft_plugin_sdk::{Value, json};
use std::fmt::Write as _;

/// (key, Russian category name, English one, colour).
pub const STATUSES: [(&str, &str, &str, &str); 6] = [
    ("open", "Открыто", "Open", "#F7768E"),
    ("question", "Вопрос", "Question", "#E0AF68"),
    ("done", "Готово", "Done", "#9ECE6A"),
    ("rejected", "Отклонено", "Rejected", "#737AA2"),
    ("review", "Проверь", "Check", "#7DCFFF"),
    ("proposal", "Предложение", "Suggestion", "#BB9AF7"),
];

#[derive(Clone, Debug, Default, PartialEq)]
pub struct Note {
    pub num: Option<u64>,
    pub text: String,
    pub replies: Vec<(String, String)>,
}

/// One remark: an annotation and where it is.
#[derive(Clone, Debug, Default, PartialEq)]
pub struct Remark {
    pub page: u64,
    pub page_name: String,
    pub layer: u64,
    pub index: u64,
    pub name: String,
    pub note: Note,
    /// A key of [`STATUSES`]; None when the annotation has no status category yet.
    pub status: Option<&'static str>,
}

fn reply(line: &str) -> Option<(String, String)> {
    let rest = line.strip_prefix('↳')?.trim_start();
    let (author, text) = rest.split_once(':')?;
    let n = author.chars().count();
    (1..=40).contains(&n).then(|| (author.trim().to_string(), text.trim().to_string()))
}

pub fn parse(label: &str) -> Note {
    let mut note = Note::default();
    let mut body: Vec<&str> = Vec::new();
    for line in label.split('\n') {
        if let Some(r) = reply(line).filter(|_| !body.is_empty() || !note.replies.is_empty()) {
            note.replies.push(r);
        } else if let Some(last) = note.replies.last_mut() {
            last.1.push('\n');
            last.1.push_str(line);
        } else {
            body.push(line);
        }
    }
    let text = body.join("\n").trim().to_string();
    let head = text.strip_prefix('#').and_then(|rest| {
        let len = rest.bytes().take_while(u8::is_ascii_digit).count();
        let tail = rest[len..].trim_start().strip_prefix('·')?;
        Some((rest[..len].parse::<u64>().ok()?, tail.trim().to_string()))
    });
    match head {
        Some((num, t)) => {
            note.num = Some(num);
            note.text = t;
        }
        None => note.text = text,
    }
    note
}

pub fn build(n: &Note) -> String {
    let mut s = format!("#{} · {}", n.num.unwrap_or(0), n.text);
    for (a, r) in &n.replies {
        let _ = write!(s, "\n↳ {a}: {r}");
    }
    s
}

/// The status a category names, in either language.
pub fn status_by_name(category: Option<&str>) -> Option<&'static str> {
    STATUSES.iter().find(|(_, ru, en, _)| category == Some(*ru) || category == Some(*en)).map(|(key, ..)| *key)
}

/// The language a category name is in.
pub fn name_lang(category: &str) -> Option<Lang> {
    STATUSES.iter().find_map(|(_, ru, en, _)| {
        if category == *ru {
            Some(Lang::Ru)
        } else if category == *en {
            Some(Lang::En)
        } else {
            None
        }
    })
}

pub fn status_name(key: &str, lang: Lang) -> &'static str {
    let s = STATUSES.iter().find(|(k, ..)| *k == key).unwrap_or(&STATUSES[0]);
    if lang == Lang::Ru { s.1 } else { s.2 }
}

pub fn status_color(key: &str) -> &'static str {
    STATUSES.iter().find(|(k, ..)| *k == key).map_or(STATUSES[0].3, |s| s.3)
}

pub fn closed(status: Option<&str>) -> bool {
    matches!(status, Some("done" | "rejected"))
}

pub fn glyph(status: Option<&str>) -> &'static str {
    match status {
        Some("done") => "✓",
        Some("question") => "?",
        Some("rejected") => "–",
        Some("review") => "◎",
        Some("proposal") => "✦",
        _ => "○",
    }
}

pub fn next_number(rs: &[Remark]) -> u64 {
    rs.iter().filter_map(|r| r.note.num).max().unwrap_or(0) + 1
}

/// Numbers and statuses for annotations made without them (by hand in Dev Mode), sorted by number:
/// the indexes of the remarks to save.
pub fn normalize(rs: &mut Vec<Remark>) -> Vec<usize> {
    let mut next = next_number(rs);
    let mut marked: Vec<(Remark, bool)> = rs
        .drain(..)
        .map(|mut r| {
            let changed = r.note.num.is_none() || r.status.is_none();
            if r.note.num.is_none() {
                r.note.num = Some(next);
                next += 1;
            }
            r.status = r.status.or(Some("open"));
            (r, changed)
        })
        .collect();
    marked.sort_by_key(|(r, _)| r.note.num);
    let mut out = Vec::new();
    for (i, (r, changed)) in marked.into_iter().enumerate() {
        if changed {
            out.push(i);
        }
        rs.push(r);
    }
    out
}

/// A click on a badge: open ⇄ done (a question or a refusal also becomes done); the agent's suggestion is taken:
/// open, for the agent to do.
pub fn toggled(status: Option<&str>) -> &'static str {
    if matches!(status, Some("done" | "proposal")) { "open" } else { "done" }
}

/// `3 замечания · 1 готово`.
pub fn summary(rs: &[Remark], lang: Lang) -> String {
    let n = rs.len();
    if n == 0 {
        return tr(lang, "Замечаний нет").into();
    }
    let (mut done, mut asked, mut review, mut proposed) = (0usize, 0usize, 0usize, 0usize);
    for r in rs {
        match r.status {
            Some("done" | "rejected") => done += 1,
            Some("question") => asked += 1,
            Some("review") => review += 1,
            Some("proposal") => proposed += 1,
            _ => {}
        }
    }
    let mut s = i18n::remarks(lang, n);
    if done > 0 {
        s.push_str(&fill(tr(lang, " · {} готово"), &[&done]));
    }
    if asked > 0 {
        s.push_str(&fill(tr(lang, " · {} с вопросом"), &[&asked]));
    }
    if review > 0 {
        s.push_str(&fill(tr(lang, " · {} проверить"), &[&review]));
    }
    if proposed > 0 {
        s.push_str(&fill(tr(lang, " · {} предложено"), &[&proposed]));
    }
    s
}

/// A reply as shown: `ask --option`'s «вопрос · варианты: 1) A; 2) B» becomes «вопрос — A / B».
pub fn reply_text(t: &str) -> String {
    match i18n::OPTIONS.iter().find_map(|m| t.split_once(m)) {
        Some((q, opts)) => {
            let opts: Vec<&str> = opts.split("; ").map(|o| o.split_once(") ").map_or(o, |(_, x)| x)).collect();
            format!("{q} — {}", opts.join(" / "))
        }
        None => t.to_string(),
    }
}

pub fn short(s: &str, n: usize) -> String {
    let one = s.replace('\n', " ");
    if one.chars().count() <= n {
        one
    } else {
        format!("{}…", one.chars().take(n.saturating_sub(1)).collect::<String>())
    }
}

/// Open ones first, then closed, each by number.
pub fn ordered(rs: &[Remark]) -> Vec<&Remark> {
    let mut v: Vec<&Remark> = rs.iter().collect();
    v.sort_by_key(|r| (closed(r.status), r.note.num));
    v
}

/// A list option: `○ #3 · Header — text`.
pub fn option(r: &Remark) -> String {
    let label = format!("{} #{} · {} — {}", glyph(r.status), r.note.num.unwrap_or(0), short(&r.name, 24), r.note.text);
    short(&label.replace(char::is_control, " "), 80)
}

/// The number an option or any `#N` text names.
pub fn number_in(s: &str) -> Option<u64> {
    let rest = &s[s.find('#')? + 1..];
    let len = rest.bytes().take_while(u8::is_ascii_digit).count();
    rest[..len].parse().ok()
}

/// What a click target names.
#[derive(Debug, PartialEq)]
pub enum Target {
    Refresh,
    /// Closed remarks shown too, or not.
    ShowDone,
    Filter(&'static str),
    /// The badge (or «Accept» on a remark to check): open ⇄ done.
    Toggle {
        layer: u64,
        index: u64,
    },
    /// «Send back» on a remark to check: open again.
    Back {
        layer: u64,
        index: u64,
    },
    Open {
        layer: u64,
        page: u64,
    },
}

/// The widget's filters: what each shows (closed remarks are added by «Done N»).
pub const FILTERS: [&str; 4] = ["active", "review", "question", "proposal"];

fn two(parts: &mut std::str::Split<'_, char>) -> Option<(u64, u64)> {
    Some((parts.next()?.parse().ok()?, parts.next()?.parse().ok()?))
}

pub fn target(t: &str) -> Option<Target> {
    let mut parts = t.split('.');
    let head = parts.next()?;
    match head {
        "refresh" => Some(Target::Refresh),
        "done" => Some(Target::ShowDone),
        "f" => {
            let name = parts.next()?;
            FILTERS.iter().find(|f| **f == name).map(|f| Target::Filter(f))
        }
        "t" | "b" | "o" => {
            let (a, b) = two(&mut parts)?;
            Some(match head {
                "t" => Target::Toggle { layer: a, index: b },
                "b" => Target::Back { layer: a, index: b },
                _ => Target::Open { layer: a, page: b },
            })
        }
        _ => None,
    }
}

/// The remark an editable text field is (`x.<layer>.<index>`).
pub fn field(f: &str) -> Option<(u64, u64)> {
    let mut parts = f.split('.');
    if parts.next()? != "x" {
        return None;
    }
    two(&mut parts)
}

/// How the widget shows the remarks; kept in its state.
#[derive(Clone, Debug, PartialEq)]
pub struct View {
    pub show_done: bool,
    pub filter: &'static str,
    pub compact: bool,
    pub light: bool,
}

impl Default for View {
    fn default() -> View {
        View { show_done: false, filter: FILTERS[0], compact: false, light: false }
    }
}

impl View {
    pub fn from_state(s: &Value) -> View {
        View {
            show_done: s["showDone"].as_bool().unwrap_or(false),
            filter: FILTERS.iter().find(|f| s["filter"].as_str() == Some(**f)).copied().unwrap_or(FILTERS[0]),
            compact: s["compact"].as_bool().unwrap_or(false),
            light: s["theme"].as_str() == Some("light"),
        }
    }

    /// The whole state (field values FigCraft put in it are left out: they're saved by then).
    pub fn state(&self) -> Value {
        json!({"showDone": self.show_done, "filter": self.filter, "compact": self.compact,
               "theme": if self.light { "light" } else { "dark" }})
    }

    /// A property menu item picked: `value` is the new toggle or the colour picked.
    pub fn apply_menu(&mut self, item: &str, value: &Value) {
        match item {
            "done" => self.show_done = value.as_bool().unwrap_or(!self.show_done),
            "compact" => self.compact = value.as_bool().unwrap_or(!self.compact),
            "theme" => self.light = value.as_str().is_some_and(|c| c.eq_ignore_ascii_case(LIGHT.bg)),
            _ => {}
        }
    }

    fn shows(&self, r: &Remark) -> bool {
        let status = r.status.unwrap_or("open");
        if closed(Some(status)) {
            return self.show_done;
        }
        self.filter == "active" || self.filter == status
    }

    fn theme(&self) -> &'static Theme {
        if self.light { &LIGHT } else { &DARK }
    }
}

/// The widget's property menu (shown while it's selected).
pub fn menu(v: &View, lang: Lang) -> Value {
    json!([
        {"item": "refresh", "label": tr(lang, "Обновить")},
        {"item": "done", "label": tr(lang, "Показывать готовые"), "type": "toggle", "checked": v.show_done},
        {"item": "compact", "label": tr(lang, "Компактно"), "type": "toggle", "checked": v.compact},
        {"item": "theme", "label": tr(lang, "Тема"), "type": "color", "options": [DARK.bg, LIGHT.bg], "value": v.theme().bg},
    ])
}

struct Theme {
    bg: &'static str,
    row: &'static str,
    line: &'static str,
    text: &'static str,
    dim: &'static str,
    faint: &'static str,
    chip_on: &'static str,
}

/// Tokyo Night, like the panels around it.
const DARK: Theme = Theme {
    bg: "#1A1B26",
    row: "#24283B",
    line: "#3B4261",
    text: "#C0CAF5",
    dim: "#A9B1D6",
    faint: "#737AA2",
    chip_on: "#2E3A5C",
};
const LIGHT: Theme = Theme {
    bg: "#FFFFFF",
    row: "#F4F5F9",
    line: "#DCDFE8",
    text: "#1F2335",
    dim: "#3B4261",
    faint: "#8389A3",
    chip_on: "#E1E6F7",
};
/// Text on a status colour (the same in both themes: the colours are light).
const ON_BADGE: &str = "#1A1B26";

const WIDTH: u64 = 460;
const PAD: u64 = 14;
/// The texts beside a row's badge: the width less the paddings, the badge and its gap.
const BODY: u64 = WIDTH - 2 * PAD - 2 * 10 - 22 - 10;
/// A widget is at most 256 layers.
const MAX_LAYERS: usize = 256;
/// A field's value is at most 1,000 characters: a longer text stays read-only.
const MAX_FIELD: usize = 1000;

fn text(t: &str, size: u64, color: &str) -> Value {
    json!({"type": "text", "text": t, "size": size, "color": color})
}

fn chip(th: &Theme, target: &str, label: &str, on: bool) -> Value {
    json!({"type": "frame", "name": label, "target": target, "layout": "horizontal", "padding": 6, "radius": 6,
           "fill": if on { th.chip_on } else { th.row }, "stroke": if on { th.faint } else { th.line },
           "children": [text(label, 11, if on { th.text } else { th.dim })]})
}

fn pill(label: &str, color: &str) -> Value {
    json!({"type": "frame", "name": "Status", "layout": "horizontal", "padding": 3, "radius": 4, "fill": color,
           "children": [{"type": "text", "text": label, "size": 9, "bold": true, "color": ON_BADGE}]})
}

fn row(th: &Theme, r: &Remark, pages: bool, compact: bool, lang: Lang) -> Value {
    let status = r.status.unwrap_or("open");
    let done = closed(Some(status));
    let num = r.note.num.unwrap_or(0);
    let (l, i) = (r.layer, r.index);
    let badge = json!({"type": "frame", "name": "Badge", "target": format!("t.{l}.{i}"), "layout": "horizontal",
                       "justify": "center", "align": "center", "width": 22, "height": 22, "radius": 11, "fill": status_color(status),
                       "children": [{"type": "text", "text": if done { glyph(Some(status)).to_string() } else { num.to_string() },
                                     "size": 10, "bold": true, "color": ON_BADGE}]});
    let review = status == "review";
    let place = if pages { format!("{} · {}", r.name, r.page_name) } else { r.name.clone() };
    let mut head = vec![
        pill(status_name(status, lang), status_color(status)),
        text(&short(&place, if review { 22 } else { 48 }), 10, th.faint),
    ];
    if review {
        head.push(chip(th, &format!("t.{l}.{i}"), tr(lang, "✓ Принять"), false));
        head.push(chip(th, &format!("b.{l}.{i}"), tr(lang, "↩ Вернуть"), false));
    }
    let mut body = vec![
        json!({"type": "frame", "name": "Head", "layout": "horizontal", "gap": 6, "align": "center", "children": head}),
    ];
    let color = if done { th.faint } else { th.text };
    if compact {
        body.push(json!({"type": "text", "name": "Text", "text": short(&r.note.text, 90), "size": 12, "color": color, "width": BODY}));
    } else {
        let full = if r.note.text.is_empty() { "…" } else { r.note.text.as_str() };
        let mut t = json!({"type": "text", "name": "Text", "text": full, "size": 12, "color": color, "width": BODY});
        if full.chars().count() <= MAX_FIELD {
            t["field"] = json!(format!("x.{l}.{i}"));
        }
        body.push(t);
        if let Some((a, t)) = r.note.replies.last() {
            body.push(json!({"type": "text", "name": "Reply", "text": short(&format!("↳ {a}: {}", reply_text(t)), 200), "size": 10,
                             "color": if status == "question" { status_color("question") } else { th.dim }, "width": BODY}));
        }
    }
    json!({"type": "frame", "name": format!("#{num}"), "target": format!("o.{l}.{}", r.page),
           "layout": "horizontal", "gap": 10, "align": "min", "padding": 10, "radius": 8, "fill": th.row,
           "stroke": if review { status_color("review") } else { th.row },
           "children": [badge, {"type": "frame", "name": "Body", "layout": "vertical", "gap": 4, "align": "min", "children": body}]})
}

/// The layers in a description, itself included.
pub fn layers(v: &Value) -> usize {
    1 + v["children"].as_array().map_or(0, |c| c.iter().map(layers).sum())
}

/// The widget: a header, the filters, the remarks the view shows (as many as fit in a widget) and a hint.
pub fn view(rs: &[Remark], v: &View, title: &str, lang: Lang) -> Value {
    let th = v.theme();
    let pages = rs.first().is_some_and(|first| rs.iter().any(|r| r.page != first.page));
    let (mut active, mut review_cnt, mut question_cnt, mut proposal_cnt) = (0usize, 0usize, 0usize, 0usize);
    for r in rs {
        if !closed(r.status) {
            active += 1;
        }
        match r.status {
            Some("review") => review_cnt += 1,
            Some("question") => question_cnt += 1,
            Some("proposal") => proposal_cnt += 1,
            _ => {}
        }
    }
    let done = rs.len() - active;
    let mut filters = vec![
        chip(th, "f.active", &fill(tr(lang, "Активные {}"), &[&active]), v.filter == "active"),
        chip(th, "f.review", &fill(tr(lang, "Проверь {}"), &[&review_cnt]), v.filter == "review"),
        chip(th, "f.question", &fill(tr(lang, "Вопросы {}"), &[&question_cnt]), v.filter == "question"),
    ];
    if proposal_cnt > 0 || v.filter == "proposal" {
        // the agent's suggestions, only while there are some
        filters.push(chip(
            th,
            "f.proposal",
            &fill(tr(lang, "Предложения {}"), &[&proposal_cnt]),
            v.filter == "proposal",
        ));
    }
    filters.push(chip(th, "done", &fill(tr(lang, "+ готовые {}"), &[&done]), v.show_done));
    let mut children = vec![
        json!({"type": "frame", "name": "Header", "layout": "horizontal", "gap": 8, "align": "center", "children": [
            {"type": "frame", "name": "Heading", "layout": "vertical", "gap": 2, "width": WIDTH - 2 * PAD - 40, "align": "min", "children": [
                {"type": "text", "name": "Title", "text": short(title, 40), "size": 14, "bold": true, "color": th.text},
                {"type": "text", "name": "Summary", "text": summary(rs, lang), "size": 11, "color": th.faint},
            ]},
            chip(th, "refresh", "↻", false),
        ]}),
        json!({"type": "frame", "name": "Filters", "layout": "horizontal", "gap": 6, "align": "center", "children": filters}),
    ];
    let shown: Vec<&Remark> = ordered(rs).into_iter().filter(|r| v.shows(r)).collect();
    let hint = text(
        tr(
            lang,
            if v.compact {
                "Клик по номеру — готово · по строке — к слою · SUPER+ALT+A — агенту"
            } else {
                "Двойной клик по тексту — правка · по номеру — готово · SUPER+ALT+A — агенту"
            },
        ),
        10,
        th.faint,
    );
    // The root, the hint and the «and N more» line are left for.
    let mut used = 3 + children.iter().map(layers).sum::<usize>();
    let mut drawn = 0;
    for r in &shown {
        let row = row(th, r, pages, v.compact, lang);
        let n = layers(&row);
        if used + n > MAX_LAYERS {
            break;
        }
        used += n;
        drawn += 1;
        children.push(row);
    }
    if shown.len() > drawn {
        children.push(text(&fill(tr(lang, "и ещё {}"), &[&(shown.len() - drawn)]), 10, th.faint));
    }
    if shown.is_empty() {
        let empty = if rs.is_empty() {
            tr(lang, "Выделите слой и нажмите SUPER+ALT+N или откройте «Замечание…»")
        } else if v.filter == "active" {
            tr(lang, "Все замечания закрыты")
        } else {
            tr(lang, "Здесь пусто")
        };
        children.push(json!({"type": "text", "name": "Empty", "text": empty, "size": 12, "color": th.faint, "width": WIDTH - 2 * PAD}));
    }
    let mut hint = hint;
    hint["name"] = json!("Hint");
    hint["width"] = json!(WIDTH - 2 * PAD);
    children.push(hint);
    json!({"type": "frame", "name": "Review", "layout": "vertical", "gap": 8, "padding": PAD, "radius": 12, "width": WIDTH, "align": "min",
           "fill": th.bg, "stroke": th.line, "children": children})
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn replies_with_options() {
        assert_eq!(reply_text("Какой размер? · варианты: 1) 16; 2) 18"), "Какой размер? — 16 / 18");
        assert_eq!(reply_text("увеличил до 16"), "увеличил до 16");
        assert_eq!(reply_text("Which size? · options: 1) 16; 2) 18"), "Which size? — 16 / 18");
    }

    #[test]
    fn statuses_in_both_languages() {
        assert_eq!((status_by_name(Some("Проверь")), status_by_name(Some("Check"))), (Some("review"), Some("review")));
        assert_eq!(status_by_name(Some("Другое")), None);
        assert_eq!((name_lang("Готово"), name_lang("Done"), name_lang("x")), (Some(Lang::Ru), Some(Lang::En), None));
        assert_eq!((status_name("open", Lang::Ru), status_name("open", Lang::En)), ("Открыто", "Open"));
        assert_eq!(
            (status_by_name(Some("Предложение")), status_by_name(Some("Suggestion"))),
            (Some("proposal"), Some("proposal"))
        );
    }

    #[test]
    fn suggestions() {
        let rs = [
            Remark { status: Some("proposal"), note: Note { num: Some(1), ..Note::default() }, ..Remark::default() },
            Remark { status: Some("open"), note: Note { num: Some(2), ..Note::default() }, ..Remark::default() },
        ];
        assert!(summary(&rs, Lang::Ru).ends_with(" · 1 предложено"), "{}", summary(&rs, Lang::Ru));
        assert_eq!((toggled(Some("proposal")), glyph(Some("proposal"))), ("open", "✦"));
        assert_eq!(target("f.proposal"), Some(Target::Filter("proposal")));
        let v = View { filter: "proposal", ..View::default() };
        assert_eq!(rs.iter().filter(|r| v.shows(r)).count(), 1);
    }

    fn r(num: Option<u64>, status: Option<&'static str>) -> Remark {
        Remark {
            layer: 5,
            index: 0,
            page: 1,
            name: "Header".into(),
            note: Note { num, text: "x".into(), ..Note::default() },
            status,
            ..Remark::default()
        }
    }

    #[test]
    fn long_panel_option_preserves_the_remark_number() {
        let mut remark = r(Some(1234), Some("open"));
        remark.name = "Длинное имя слоя".repeat(4);
        remark.note.text = "Один\tдва\nтри ".repeat(10);
        let label = option(&remark);
        assert_eq!(label.chars().count(), 80);
        assert_eq!(number_in(&label), Some(1234));
        assert!(label.ends_with('…'));
        assert!(!label.chars().any(char::is_control));
    }

    #[test]
    fn labels_round_trip_like_review_py() {
        let n = Note {
            num: Some(7),
            text: "Кнопка налезает".into(),
            replies: vec![("Claude".into(), "увеличил padding".into()), ("Я".into(), "ок".into())],
        };
        let label = build(&n);
        assert_eq!(label, "#7 · Кнопка налезает\n↳ Claude: увеличил padding\n↳ Я: ок");
        assert_eq!(parse(&label), n);
        assert_eq!(parse("Сделать крупнее"), Note { text: "Сделать крупнее".into(), ..Note::default() });
        assert_eq!(parse("#3 · две\nстроки").text, "две\nстроки");
        assert_eq!(parse("#3 · a\n↳ Claude: x\ny").replies, vec![("Claude".to_string(), "x\ny".to_string())]);
        assert_eq!(parse("↳ not a reply: first").text, "↳ not a reply: first");
        assert_eq!(parse("#12x · no").num, None);
    }

    #[test]
    fn numbers_statuses_and_targets() {
        let mut rs = vec![r(Some(4), Some("done")), r(None, None), r(Some(2), None)];
        assert_eq!(normalize(&mut rs), vec![0, 2], "the new number and the missing status are saved, #4 isn't");
        assert_eq!(
            rs.iter().map(|r| (r.note.num, r.status)).collect::<Vec<_>>(),
            vec![(Some(2), Some("open")), (Some(4), Some("done")), (Some(5), Some("open"))]
        );
        assert_eq!(summary(&rs, Lang::Ru), "3 замечания · 1 готово");
        assert_eq!(summary(&rs, Lang::En), "3 remarks · 1 done");
        assert_eq!(
            (summary(&rs[..1], Lang::Ru), summary(&[], Lang::Ru), summary(&[], Lang::En)),
            ("1 замечание".to_string(), "Замечаний нет".to_string(), "No remarks".to_string())
        );
        assert_eq!(
            ordered(&rs).iter().map(|r| r.note.num).collect::<Vec<_>>(),
            vec![Some(2), Some(5), Some(4)],
            "open first"
        );
        assert_eq!((toggled(Some("done")), toggled(Some("open")), toggled(Some("question"))), ("open", "done", "done"));
        assert_eq!(option(&rs[0]), "○ #2 · Header — x");
        assert_eq!(number_in("✓ #12 · x"), Some(12));
        assert_eq!(target("t.42.1"), Some(Target::Toggle { layer: 42, index: 1 }));
        assert_eq!(target("o.42.7"), Some(Target::Open { layer: 42, page: 7 }));
        assert_eq!(
            (target("refresh"), target("done"), target("t.x"), target("zzz")),
            (Some(Target::Refresh), Some(Target::ShowDone), None, None)
        );
    }

    #[test]
    fn widget_targets_fields_and_view() {
        assert_eq!(target("b.42.1"), Some(Target::Back { layer: 42, index: 1 }));
        assert_eq!((target("f.review"), target("f.zzz")), (Some(Target::Filter("review")), None));
        assert_eq!((field("x.42.1"), field("t.42.1"), field("x.42")), (Some((42, 1)), None, None));
        let mut v = View::from_state(&json!({}));
        assert_eq!(v, View::default());
        v.apply_menu("theme", &json!("#ffffff"));
        v.apply_menu("compact", &json!(true));
        v.apply_menu("done", &Value::Null);
        assert!(v.light && v.compact && v.show_done);
        let mut s = v.state();
        s["x.1.0"] = json!("typed");
        assert_eq!(View::from_state(&s), v);
        assert!(v.state().get("x.1.0").is_none(), "field values don't stay in the state");
        assert_eq!(menu(&v, Lang::En)[3]["value"], "#FFFFFF");
    }

    fn rows(v: &Value) -> Vec<String> {
        v["children"]
            .as_array()
            .into_iter()
            .flatten()
            .filter_map(|c| {
                c["target"].as_str().filter(|t| t.starts_with("o.")).and(c["name"].as_str()).map(str::to_string)
            })
            .collect()
    }

    #[test]
    fn widget_filters() {
        let rs = vec![
            r(Some(1), Some("open")),
            r(Some(2), Some("done")),
            r(Some(3), Some("review")),
            r(Some(4), Some("question")),
        ];
        let at = |filter, show_done| view(&rs, &View { filter, show_done, ..View::default() }, "design", Lang::En);
        assert_eq!(rows(&at("active", false)), ["#1", "#3", "#4"]);
        assert_eq!(rows(&at("active", true)), ["#1", "#3", "#4", "#2"]);
        assert_eq!(rows(&at("review", false)), ["#3"]);
        assert_eq!(rows(&at("question", false)), ["#4"]);
        let filters = &at("active", false)["children"][1]["children"];
        let labels: Vec<&str> = filters.as_array().into_iter().flatten().filter_map(|c| c["name"].as_str()).collect();
        assert_eq!(labels, ["Active 3", "Check 1", "Questions 1", "+ done 1"]);
        let empty = view(&rs[..2], &View { filter: "review", ..View::default() }, "design", Lang::En);
        assert_eq!(empty["children"][2]["text"], "Nothing here");
    }

    #[test]
    fn widget_rows() {
        let th = &DARK;
        let done = row(th, &r(Some(2), Some("done")), false, false, Lang::En);
        assert_eq!(done["children"][0]["children"][0]["text"], "✓");
        let open = row(th, &r(Some(1), Some("open")), false, false, Lang::Ru);
        assert_eq!(open["children"][0]["children"][0]["text"], "1");
        let body = &open["children"][1]["children"];
        assert_eq!(body[0]["children"][0]["children"][0]["text"], "Открыто");
        assert_eq!(body[1]["field"], "x.5.0", "the text is editable");
        let compact = row(th, &r(Some(1), Some("open")), false, true, Lang::Ru);
        assert!(compact["children"][1]["children"][1].get("field").is_none());
        let check = row(th, &r(Some(3), Some("review")), false, false, Lang::En);
        let head: Vec<&str> = check["children"][1]["children"][0]["children"]
            .as_array()
            .into_iter()
            .flatten()
            .filter_map(|c| c["target"].as_str())
            .collect();
        assert_eq!(head, ["t.5.0", "b.5.0"], "accept and send back");
        let paged = row(th, &Remark { page_name: "Б".into(), ..r(Some(1), Some("open")) }, true, false, Lang::En);
        assert_eq!(paged["children"][1]["children"][0]["children"][1]["text"], "Header · Б");
    }

    #[test]
    fn widget_stays_within_256_layers() {
        let many: Vec<Remark> = (1..=200)
            .map(|n| {
                let mut x = r(Some(n), Some("review"));
                x.note.replies = vec![("Claude".into(), "done".into())];
                x
            })
            .collect();
        for compact in [false, true] {
            let v = view(&many, &View { compact, ..View::default() }, "design", Lang::En);
            assert!(layers(&v) <= MAX_LAYERS, "{} layers", layers(&v));
            let shown = rows(&v).len();
            assert!(shown >= 10, "{shown} rows");
            let more = v["children"].as_array().and_then(|c| c.iter().rev().nth(1)).map(|c| c["text"].clone());
            assert_eq!(more, Some(json!(format!("and {} more", 200 - shown))));
        }
    }
}
