module.exports = function withFooterEmail(html, lang) {
  return html.replace(/<footer\b[\s\S]*?<\/footer>/, footer => {
    const address = footer.match(/<a href="mailto:([^"]+)"/)?.[1];
    if (!address) return footer;
    const label = lang === 'pl' ? 'Kopiuj' : 'Copy';
    const emailLabel = lang === 'pl' ? 'Kopiuj adres e-mail' : 'Copy email address';
    const markup = `<!-- w4 footer email:start --><span class="email-toast">
        <span class="email-toast-controls">
          <a href="mailto:${address}">${address}</a>
          <button type="button" aria-label="${emailLabel}" hidden>${label}</button>
        </span>
        <span class="email-toast-message" aria-hidden="true"></span>
        <span class="email-toast-announcement" role="status"></span>
      </span><!-- w4 footer email:end -->`;
    return footer.replace(/<!-- w4 footer email:start -->[\s\S]*?<!-- w4 footer email:end -->|<a href="mailto:[^"]+">[^<]+<\/a>/, markup);
  });
};
