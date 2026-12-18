use crate::error::{CoreError, Result};
use crate::model::Draft;
use lettre::message::{Mailbox, header};
use lettre::transport::smtp::authentication::Credentials;
use lettre::{Message, SmtpTransport, Transport};

pub fn send(
    host: &str,
    port: u16,
    user: &str,
    pass: &str,
    from: &str,
    draft: &Draft,
) -> Result<Vec<u8>> {
    let email = Message::builder()
        .from(from.parse::<Mailbox>().map_err(CoreError::smtp)?)
        .to(draft.to.parse::<Mailbox>().map_err(CoreError::smtp)?)
        .subject(&draft.subject)
        .header(header::ContentType::TEXT_PLAIN)
        .body(draft.body.clone())
        .map_err(CoreError::smtp)?;
    let raw = email.formatted();

    let mailer = SmtpTransport::relay(host)
        .map_err(CoreError::smtp)?
        .port(port)
        .credentials(Credentials::new(user.into(), pass.into()))
        .build();
    mailer.send(&email).map_err(CoreError::smtp)?;
    Ok(raw)
}
