use mail_parser::MessageParser;

pub struct Parsed {
    pub subject: String,
    pub from_name: String,
    pub from_address: String,
    pub date: String,
    pub text: Option<String>,
    pub html: Option<String>,
    pub has_attachments: bool,
    pub preview: String,
}

pub fn parse(raw: &[u8]) -> Parsed {
    let Some(m) = MessageParser::default().parse(raw) else {
        return Parsed {
            subject: String::new(),
            from_name: String::new(),
            from_address: String::new(),
            date: String::new(),
            text: None,
            html: None,
            has_attachments: false,
            preview: String::new(),
        };
    };
    let (from_name, from_address) = m
        .from()
        .and_then(|a| a.first())
        .map(|addr| {
            (
                addr.name().unwrap_or("").to_string(),
                addr.address().unwrap_or("").to_string(),
            )
        })
        .unwrap_or_default();
    let text = m.body_text(0).map(|c| c.into_owned());
    let html = m.body_html(0).map(|c| c.into_owned());
    let preview = text
        .as_deref()
        .unwrap_or("")
        .chars()
        .take(140)
        .collect::<String>()
        .replace(['\n', '\r'], " ");
    Parsed {
        subject: m.subject().unwrap_or("").to_string(),
        from_name,
        from_address,
        date: m.date().map(|d| d.to_rfc3339()).unwrap_or_default(),
        text,
        html,
        has_attachments: m.attachments().count() > 0,
        preview,
    }
}
