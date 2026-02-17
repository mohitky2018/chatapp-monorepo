export default function FormField({ id, label, type = 'text', value, onChange, autoComplete, required = true }) {
    return (
        <label data-field>
            {label}
            <input
                id={id}
                name={id}
                type={type}
                autoComplete={autoComplete}
                required={required}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={`Enter ${label.toLowerCase()}`}
            />
        </label>
    );
}
