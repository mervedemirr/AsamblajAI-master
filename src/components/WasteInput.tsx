/**
 * WasteInput — serbest metinle atık girişi.
 * Kullanıcı "2 plastik şişe, kırık şemsiye..." yazar; üst bileşen [Oluştur]'da
 * bunu /api/agent/analyze-waste (freetext) ile envantere çevirir.
 */

interface WasteInputProps {
  value: string;
  onChange: (text: string) => void;
}

export default function WasteInput({ value, onChange }: WasteInputProps) {
  return (
    <div className="space-y-2">
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={4}
        placeholder="Örn: 2 plastik şişe, kırık şemsiye, eski gazete, bir avuç şişe kapağı..."
        className="w-full bg-sm-sidebar/60 border border-sm-border-light rounded-sm p-3 text-sm text-sm-text placeholder:text-sm-dark focus:border-sm-gold focus:outline-none resize-none"
      />
      <p className="text-[10px] font-mono text-sm-muted">
        Virgülle ayır, istersen adet yaz ("2 şişe"). Tanımadığım şeyleri de eklerim.
      </p>
    </div>
  );
}
