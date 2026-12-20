export type AuthType = "none" | "bearer";

interface Props {
  type: AuthType;
  token: string;
  onType: (t: AuthType) => void;
  onToken: (t: string) => void;
}

export default function AuthPanel({ type, token, onType, onToken }: Props) {
  return (
    <div className="max-w-md space-y-3">
      <label className="block">
        <span className="mb-1 block text-[11px] uppercase tracking-wider text-muted">
          Type
        </span>
        <select
          value={type}
          onChange={(e) => onType(e.target.value as AuthType)}
          className="h-9 w-full rounded-lg border border-line bg-surface px-2.5 outline-none focus:border-brand"
        >
          <option value="none">No Auth</option>
          <option value="bearer">Bearer Token</option>
        </select>
      </label>

      {type === "bearer" && (
        <label className="block">
          <span className="mb-1 block text-[11px] uppercase tracking-wider text-muted">
            Token
          </span>
          <input
            value={token}
            onChange={(e) => onToken(e.target.value)}
            placeholder="{{access_token}}"
            spellCheck={false}
            className="h-9 w-full rounded-lg border border-line bg-surface px-2.5 font-mono text-[13px] outline-none placeholder:text-muted focus:border-brand"
          />
        </label>
      )}

      {type === "none" && (
        <p className="text-muted">Ye request bina authorization ke jayegi.</p>
      )}
    </div>
  );
}
