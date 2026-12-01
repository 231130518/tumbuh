// Terapkan tema sebelum CSS dimuat agar halaman langsung memakai palet yang dipilih.
(() => {
  const key = "tumbuh-theme";
  const system = window.matchMedia("(prefers-color-scheme: dark)");
  let preference = null;
  let button;
  try {
    preference = localStorage.getItem(key);
  } catch {
    // Pilihan tetap berfungsi untuk halaman ini jika penyimpanan dibatasi.
  }

  function render() {
    const dark = preference === "dark" || (preference !== "light" && system.matches);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    if (!button) return;
    button.setAttribute("aria-pressed", String(dark));
    button.title = dark ? "Gunakan mode terang" : "Gunakan mode gelap";
    button.textContent = dark ? "☀︎" : "☾";
  }

  render();
  system.addEventListener("change", render);
  window.addEventListener("storage", (event) => {
    if (event.key !== key && event.key !== null) return;
    preference = event.newValue;
    render();
  });

  window.TumbuhTheme = {
    mount(actions) {
      button = document.createElement("button");
      button.type = "button";
      button.className = "theme-toggle";
      button.setAttribute("aria-label", "Mode gelap");
      actions.insertBefore(button, actions.querySelector(".menu-toggle") || actions.firstChild);
      render();
      button.addEventListener("click", () => {
        preference = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
        render();
        try {
          localStorage.setItem(key, preference);
        } catch {
          // Tema yang aktif tetap bisa digunakan selama halaman terbuka.
        }
      });
    },
  };
})();
