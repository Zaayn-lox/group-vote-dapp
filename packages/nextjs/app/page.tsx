"use client";

import Link from "next/link";
import { useScaffoldReadContract } from "~~/hooks/scaffold-eth";

export default function ResultsPage() {
  const { data, isError } = useScaffoldReadContract({
    contractName: "GroupVote",
    functionName: "getResults",
  });

  const [proposal, inFavor, against] = data ?? [];
  const total = inFavor !== undefined && against !== undefined ? inFavor + against : undefined;
  const share = total && inFavor !== undefined ? Number((inFavor * BigInt(100)) / total) : 0;

  return (
    <div className="vote-page">
      <p className="vote-eyebrow">Локальная сеть Hardhat · 31337</p>
      <h1>Результаты голосования</h1>
      <p className="vote-description">Счётчики обновляются после подтверждения транзакции</p>
      <section className="vote-card" aria-label="Итоги голосования">
        <h2>{proposal ?? "Предложение группы"}</h2>
        {isError ? (
          <p role="alert">Не удалось прочитать результаты. Проверьте запуск узла и развёртывание контракта</p>
        ) : total === undefined ? (
          <p role="status">Загружаем результаты из контракта…</p>
        ) : (
          <>
            <div className="vote-numbers">
              <div><p>За</p><strong data-testid="votes-for">{String(inFavor)}</strong></div>
              <div><p>Против</p><strong data-testid="votes-against">{String(against)}</strong></div>
            </div>
            {total > BigInt(0) && (
              <div className="vote-progress" role="img" aria-label={`За: ${share} процентов`}>
                <span style={{ width: `${share}%` }} />
              </div>
            )}
            <p className="vote-description">Всего голосов: {String(total)}</p>
          </>
        )}
        <Link href="/vote" className="vote-primary">Перейти к голосованию</Link>
      </section>
    </div>
  );
}
