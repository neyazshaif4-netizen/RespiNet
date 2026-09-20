function Header() {
  return (
    <header className="header">
      <span className="header-eyebrow">Model online</span>
      <h1 className="header-title">RespiNet</h1>
      <p className="header-sub">
        Upload a chest X-ray. The model sorts it into one of four classes and
        highlights the regions it looked at.
      </p>
    </header>
  );
}

export default Header;
