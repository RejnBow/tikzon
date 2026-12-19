document.addEventListener("DOMContentLoaded", () => {
  const logo = document.getElementById("brand-logo");
  const placeholder = document.getElementById("logo-placeholder");
  if (!logo || !placeholder) return;
  logo.addEventListener("load", () => {
    logo.style.display = "block";
    placeholder.style.display = "none";
  });
  logo.addEventListener("error", () => {
    logo.style.display = "none";
    placeholder.style.display = "grid";
  });
});
