import { useState } from 'react';
import { NotebookPen } from 'lucide-react';

interface EmptyWelcomeViewProps {
  onCreateFirstBill: (name: string) => void;
}

export function EmptyWelcomeView({ onCreateFirstBill }: EmptyWelcomeViewProps) {
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('请先输入账单名称');
      return;
    }
    onCreateFirstBill(trimmed);
  };

  return (
    <main className="welcome-view">
      <div className="welcome-mark" aria-hidden="true">
        <NotebookPen size={26} strokeWidth={1.8} />
      </div>
      <h1 className="welcome-title">简账</h1>
      <p className="welcome-subtitle">新建你的第一个账单，开始轻松记录生活费</p>

      <form className="welcome-form" onSubmit={handleSubmit} noValidate>
        <input
          type="text"
          className="field-input welcome-input"
          placeholder="输入账单名称（如：12月生活费）"
          aria-label="账单名称"
          value={name}
          maxLength={40}
          autoFocus
          onChange={(event) => {
            setName(event.target.value);
            if (error) {
              setError('');
            }
          }}
        />
        {error ? (
          <p className="composer-error" role="alert">
            {error}
          </p>
        ) : null}
        <button type="submit" className="welcome-submit">
          新建账单
        </button>
      </form>
    </main>
  );
}
