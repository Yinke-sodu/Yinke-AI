/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      // 颜色/圆角/阴影统一引用 src/index.css 中的设计 token，
      // 调整规范时只需修改 index.css 的 :root。
      colors: {
        primary: "var(--primary)",
        "primary-hover": "var(--primary-hover)",
        "primary-bg": "var(--primary-bg)",

        "bg-page": "var(--bg-page)",
        "bg-sidebar": "var(--bg-sidebar)",
        "bg-card": "var(--bg-card)",

        "text-title": "var(--text-title)",
        "text-title-2": "var(--text-title-2)",
        "text-primary": "var(--text-primary)",
        "text-primary-2": "var(--text-primary-2)",
        "text-secondary": "var(--text-secondary)",
        "text-secondary-2": "var(--text-secondary-2)",
        "text-tertiary": "var(--text-tertiary)",
        "text-version": "var(--text-version)",

        "border-default": "var(--border-default)",
        "border-light": "var(--border-light)",
        "border-soft": "var(--border-soft)",

        "success-badge": "var(--success-badge)",
        "success-bg": "var(--success-bg)",
        overlay: "var(--overlay)",
      },
      borderRadius: {
        card: "var(--radius-card)",
        modal: "var(--radius-modal)",
        btn: "var(--radius-btn)",
        item: "var(--radius-item)",
        search: "var(--radius-search)",
      },
      boxShadow: {
        card: "var(--shadow-card)",
        modal: "var(--shadow-modal)",
      },
      fontFamily: {
        sans: [
          "'PingFang SC'",
          "'Microsoft YaHei'",
          "'Noto Sans SC'",
          "'Inter'",
          "system-ui",
          "sans-serif",
        ],
        inter: ["'Inter'", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
