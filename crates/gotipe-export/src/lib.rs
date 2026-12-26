//! Convert GoTipe documents to HTML, Markdown, plain text, PDF and DOCX.
//!
//! The `pdf` and `docx` features enable the two binary writers. To convert a file
//! from a shell, see the [CLI example](https://gotipe.com/docs/conversion/server/#convert-markdown-to-pdf-and-docx-with-the-rust-cli).
//!
//! Use [`input::document_from_json`] for a document saved with the editor's
//! `getJSON()`. With the `markdown` feature, `markdown::from_markdown` reads
//! Markdown using a schema from `gotipe-core`. Pass the same document to
//! `pdf::to_pdf` and `docx::to_docx` to create both files.

#[cfg(feature = "image-data")]
mod assets;
#[cfg(any(feature = "pdf", feature = "docx"))]
mod document_checks;
pub mod input;
pub mod json;
#[cfg(any(feature = "pdf", feature = "docx"))]
mod links;
pub mod plaintext;
#[cfg(any(feature = "markdown", feature = "docx", feature = "pdf"))]
mod table_span;

// Both writers emit inline markup. The HTML renderer and sanitizer are optional.
#[cfg(any(feature = "html", feature = "markdown"))]
mod markup {
    pub(super) mod js;
    pub(super) mod safety;
}

#[cfg(feature = "html")]
pub mod html;

/// A static regular expression of the Markdown reader and writer, compiled once.
#[cfg(feature = "markdown")]
macro_rules! re {
    ($pattern:literal) => {{
        static RE: std::sync::OnceLock<regex::Regex> = std::sync::OnceLock::new();
        RE.get_or_init(|| regex::Regex::new($pattern).expect("static grammar pattern"))
    }};
}
#[cfg(feature = "markdown")]
pub mod markdown;
#[cfg(feature = "markdown")]
mod markdown_parse;

use gotipe_core::Document;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(default)]
pub struct ExportOptions {
    /// Neutral structural styles, as `inlineStyles` of `serializeHtml`.
    pub inline_styles: bool,
    /// One class per block from this CSS identifier prefix, as `classPrefix` of `serializeHtml`.
    pub class_prefix: Option<String>,
    pub csp_nonce: Option<String>,
    pub base_url: Option<String>,
    pub css_classes: bool,
    pub highlight_code: bool,
    pub include_metadata: bool,
}

impl Default for ExportOptions {
    fn default() -> Self {
        ExportOptions {
            inline_styles: false,
            class_prefix: None,
            csp_nonce: None,
            base_url: None,
            css_classes: true,
            highlight_code: false,
            include_metadata: false,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ImportOptions {
    pub strict: bool,
    pub sanitize: bool,
    pub max_blocks: Option<usize>,
    pub allowed_tags: Option<Vec<String>>,
    pub image_base_url: Option<String>,
}

impl Default for ImportOptions {
    fn default() -> Self {
        ImportOptions {
            strict: false,
            sanitize: true,
            max_blocks: None,
            allowed_tags: None,
            image_base_url: None,
        }
    }
}

#[derive(Debug, Clone, thiserror::Error)]
pub enum ConvertError {
    #[error("Unsupported block type: {0}")]
    UnsupportedBlockType(String),

    #[error("Unsupported mark: {0}")]
    UnsupportedMark(String),

    #[error("Encoding error: {0}")]
    Encoding(String),

    #[error("Font not found: {0}")]
    FontNotFound(String),

    #[error("Image error: {0}")]
    ImageError(String),

    #[error("Parse error: {0}")]
    ParseError(String),

    #[error("Invalid options: {0}")]
    InvalidOptions(String),
}

impl ConvertError {
    /// Stable machine-readable reason, shared by the native converter and the WASM exporter.
    pub fn code(&self) -> &'static str {
        match self {
            ConvertError::UnsupportedBlockType(_) => "UNSUPPORTED_BLOCK_TYPE",
            ConvertError::UnsupportedMark(_) => "UNSUPPORTED_MARK",
            ConvertError::Encoding(_) => "ENCODING_ERROR",
            ConvertError::FontNotFound(_) => "FONT_NOT_FOUND",
            ConvertError::ImageError(_) => "IMAGE_ERROR",
            ConvertError::ParseError(_) => "PARSE_ERROR",
            ConvertError::InvalidOptions(_) => "INVALID_OPTIONS",
        }
    }
}

// Convenience re-exports for common operations
pub fn to_json(doc: &Document) -> String {
    json::to_json(doc)
}

pub fn from_json(json_str: &str) -> Result<Document, ConvertError> {
    json::from_json(json_str)
}

pub fn to_plaintext(doc: &Document) -> String {
    plaintext::to_plaintext(doc)
}

#[cfg(feature = "html")]
pub fn to_html(doc: &Document) -> Result<String, ConvertError> {
    html::to_html(doc, &ExportOptions::default())
}

#[cfg(feature = "markdown")]
pub fn to_markdown(doc: &Document) -> String {
    markdown::to_markdown(doc)
}

#[cfg(feature = "docx")]
pub mod docx;
#[cfg(feature = "pdf")]
pub mod pdf;
