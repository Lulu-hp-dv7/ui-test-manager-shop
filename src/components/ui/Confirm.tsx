import { Modal }   from "./Modal";
import { Button }  from "./Button";

interface ConfirmProps {
    title:     string;
    body:      string;
    onConfirm: () => void;
    onClose:   () => void;
    danger?:   boolean;
    loading?:  boolean;
}

export function Confirm({ title, body, onConfirm, onClose, danger, loading }: ConfirmProps) {
    return (
        <Modal title={title} onClose={onClose}>
            <div className="space-y-4">
                <div className={`rounded-xl p-4 text-sm border
          ${danger ? "bg-red-50 text-red-700 border-red-100"
                    : "bg-amber-50 text-amber-700 border-amber-100"}`}>
                    {body}
                </div>
                <div className="flex gap-2 justify-end">
                    <Button label="Annuler" variant="secondary" onClick={onClose} />
                    <Button label="Confirmer" variant={danger ? "danger" : "primary"}
                            onClick={onConfirm} loading={loading} />
                </div>
            </div>
        </Modal>
    );
}
