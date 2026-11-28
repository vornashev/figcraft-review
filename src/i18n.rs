//! The plugin's texts in Russian and English, gettext-style like agent/i18n.py: the Russian text is the
//! id and [`tr`] gives its English. FigCraft hands plugins no locale, so the language is the plugin's
//! setting, which the chat and the CLI set through the `language` command; without it, the language of
//! the document's status categories.

#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum Lang {
    Ru,
    #[default]
    En,
}

impl Lang {
    /// `ru`, `ru-RU`… → Russian, anything else English.
    pub fn from_tag(tag: &str) -> Lang {
        if tag.get(..2).is_some_and(|p| p.eq_ignore_ascii_case("ru")) { Lang::Ru } else { Lang::En }
    }

    pub fn tag(self) -> &'static str {
        match self {
            Lang::Ru => "ru",
            Lang::En => "en",
        }
    }
}

/// `text` (Russian) in `lang`; `{}` in it are filled in order by [`fill`].
pub fn tr(lang: Lang, text: &'static str) -> &'static str {
    if lang == Lang::Ru {
        return text;
    }
    match text {
        "Ревью" => "Review",
        "Выделите слой на холсте" => "Select a layer on the canvas",
        " и ещё {}" => " and {} more",
        " · уже {}" => " · already {}",
        "Слой: «{}» {}{}{}" => "Layer: «{}» {}{}{}",
        "Замечание" => "Remark",
        "Добавить #{}" => "Add #{}",
        "Замечания" => "Remarks",
        "Вернуть в работу" => "Reopen",
        "Готово" => "Done",
        "Удалить" => "Remove",
        "SUPER+ALT+A — скопировать все открытые для агента" => {
            "SUPER+ALT+A — copy every open one for the agent"
        }
        "Сначала выделите слой" => "Select a layer first",
        "Напишите замечание" => "Write a remark",
        "Добавлено #{}" => "Added #{}",
        "Добавлено #{}–#{}" => "Added #{}–#{}",
        "#{} готово" => "#{} done",
        "#{} снова в работе" => "#{} reopened",
        "#{} удалено" => "#{} removed",
        "Замечаний нет" => "No remarks",
        " · {} готово" => " · {} done",
        " · {} с вопросом" => " · {} with a question",
        " · {} проверить" => " · {} to check",
        " · {} предложено" => " · {} suggested",
        "Предложения {}" => "Suggestions {}",
        "и ещё {}" => "and {} more",
        "Выделите слой и нажмите SUPER+ALT+N или откройте «Замечание…»" => {
            "Select a layer and press SUPER+ALT+N, or open «Remark…»"
        }
        "Все замечания закрыты" => "All remarks are closed",
        "Обновить" => "Refresh",
        "Показывать готовые" => "Show done",
        "Компактно" => "Compact",
        "Тема" => "Theme",
        "✓ Принять" => "✓ Accept",
        "↩ Вернуть" => "↩ Send back",
        "Активные {}" => "Active {}",
        "Проверь {}" => "Check {}",
        "Вопросы {}" => "Questions {}",
        "+ готовые {}" => "+ done {}",
        "Здесь пусто" => "Nothing here",
        "Клик по номеру — готово · по строке — к слою · SUPER+ALT+A — агенту" => {
            "Click a number — done · a row — go to the layer · SUPER+ALT+A — for the agent"
        }
        "Двойной клик по тексту — правка · по номеру — готово · SUPER+ALT+A — агенту" => {
            "Double-click a text — edit · a number — done · SUPER+ALT+A — for the agent"
        }
        other => other,
    }
}

/// `template` with each `{}` replaced by the next of `args`.
pub fn fill(template: &str, args: &[&dyn core::fmt::Display]) -> String {
    let mut out = String::new();
    let mut args = args.iter();
    let mut parts = template.split("{}").peekable();
    while let Some(part) = parts.next() {
        out.push_str(part);
        if parts.peek().is_some()
            && let Some(a) = args.next()
        {
            out.push_str(&a.to_string());
        }
    }
    out
}

/// `3 замечания` / `3 remarks`.
pub fn remarks(lang: Lang, n: usize) -> String {
    let word = match lang {
        Lang::En if n == 1 => "remark",
        Lang::En => "remarks",
        Lang::Ru => match (n % 10, n % 100) {
            (_, 11..=14) => "замечаний",
            (1, _) => "замечание",
            (2..=4, _) => "замечания",
            _ => "замечаний",
        },
    };
    format!("{n} {word}")
}

/// What follows a question in a reply with options to pick: `вопрос · варианты: 1) A; 2) B`.
pub const OPTIONS: [&str; 2] = [" · варианты: ", " · options: "];

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn langs() {
        assert_eq!(
            [Lang::from_tag("ru"), Lang::from_tag("RU-ru"), Lang::from_tag("en"), Lang::from_tag("")],
            [Lang::Ru, Lang::Ru, Lang::En, Lang::En]
        );
        assert_eq!(tr(Lang::Ru, "Готово"), "Готово");
        assert_eq!(tr(Lang::En, "Готово"), "Done");
    }

    #[test]
    fn filled() {
        assert_eq!(fill(tr(Lang::En, "Добавлено #{}–#{}"), &[&2, &4]), "Added #2–#4");
        assert_eq!(fill("{} и {}", &[&1]), "1 и ");
    }

    #[test]
    fn plurals() {
        let ru: Vec<String> = [1, 3, 5, 11, 21].iter().map(|&n| remarks(Lang::Ru, n)).collect();
        assert_eq!(ru, ["1 замечание", "3 замечания", "5 замечаний", "11 замечаний", "21 замечание"]);
        assert_eq!((remarks(Lang::En, 1), remarks(Lang::En, 2)), ("1 remark".to_string(), "2 remarks".to_string()));
    }

    /// Every text the plugin passes to `tr` has its English (a text without one comes back as is).
    #[test]
    fn every_text_translated() {
        let mut n = 0;
        for src in [include_str!("lib.rs"), include_str!("review.rs")] {
            for piece in src.split("tr(lang, \"").skip(1).chain(src.split("tr(l, \"").skip(1)) {
                let Some(end) = piece.find("\")") else { continue };
                let text = &piece[..end];
                if !text.chars().any(|c| matches!(c, 'а'..='я' | 'А'..='Я' | 'ё' | 'Ё')) {
                    continue;
                }
                // tr wants a 'static str: look it up through a leaked copy.
                let leaked: &'static str = Box::leak(text.to_string().into_boxed_str());
                assert_ne!(tr(Lang::En, leaked), text, "no English for «{text}»");
                n += 1;
            }
        }
        assert!(n > 25, "found the texts ({n})");
    }
}
