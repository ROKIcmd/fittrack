import { useRef, useState } from "react";
import { FileUp } from "lucide-react";
import Button from "../ui/Button";

export default function UploadBox({
  label = "Import JSON template",
  accept = ".json,.csv,.txt",
  onFileParsed,
}) {
  const inputRef = useRef(null);
  const [fileName, setFileName] = useState("");

  function handleChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      onFileParsed?.(String(reader.result || ""), file.name);
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-[#33465f] bg-[#101826] px-4 py-3 text-xs">
      <div className="flex items-center gap-2.5 min-w-0">
        <FileUp className="h-4 w-4 shrink-0 text-blue-400" aria-hidden="true" />
        <span className="truncate text-slate-300">
          {fileName ? `Loaded: ${fileName}` : label}
        </span>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleChange}
        className="sr-only"
      />
      <Button variant="outline" size="sm" onClick={() => inputRef.current?.click()}>
        Choose File
      </Button>
    </div>
  );
}
