function cx(...parts) {
  return parts.filter(Boolean).join(" ");
}

export function Card({ children, className, ...props }) {
  return (
    <section className={cx("card", className)} {...props}>
      {children}
    </section>
  );
}

export function Button({ children, type = "button", className, ...props }) {
  return (
    <button type={type} className={cx("button", className)} {...props}>
      {children}
    </button>
  );
}

export function Badge({ children, className, ...props }) {
  return (
    <span className={cx("badge2", className)} {...props}>
      {children}
    </span>
  );
}

export function Empty({ title, className, ...props }) {
  return (
    <div className={cx("empty", className)} {...props}>
      <h2>{title}</h2>
      <p>Demo content will be available in the next product phase.</p>
    </div>
  );
}
