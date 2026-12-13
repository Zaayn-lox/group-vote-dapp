"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useAccount } from "wagmi";
import { hardhat } from "viem/chains";
import { useScaffoldReadContract, useScaffoldWriteContract } from "~~/hooks/scaffold-eth";

type Status = { kind: "loading" | "success" | "error"; message: string; hash?: string };

export default function VotePage() {
  const { address, chainId } = useAccount();
  const [choice, setChoice] = useState<boolean>();
  const [status, setStatus] = useState<Status>();
  const pending = useRef(false);

  const { data: results } = useScaffoldReadContract({
    contractName: "GroupVote",
    functionName: "getResults",
  });

  const { data: hasVoted, refetch } = useScaffoldReadContract({
    contractName: "GroupVote",
    functionName: "hasVoted",
    args: [address],
  });

  const { writeContractAsync } = useScaffoldWriteContract({ contractName: "GroupVote" });
  const ready = Boolean(address && chainId === hardhat.id && results);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || choice === undefined || pending.current) return;

    pending.current = true;
    setStatus({ kind: "loading", message: "Подтвердите действие в кошельке и дождитесь обработки транзакции" });

    try {
      if (hasVoted) {
        setStatus({ kind: "error", message: "Этот адрес уже голосовал. Повторный голос отклонён" });
        return;
      }

      let confirmed = false;
      const hash = await writeContractAsync(
        { functionName: "vote", args: [choice] },
        { onBlockConfirmation: receipt => { confirmed = receipt.status === "success"; } },
      );

      if (!hash || !confirmed) throw new Error("Vote not confirmed");
      setStatus({ kind: "success", message: "Транзакция подтверждена. Голос учтён", hash });
      void refetch();
    } catch (error) {
      const details = error instanceof Error ? error.message : String(error);

      const message = details.includes("Already voted")
        ? "Этот адрес уже голосовал. Повторный голос отклонён"
        : /user rejected|denied/i.test(details)
          ? "Подписание отклонено в кошельке"
          : "Голос не подтверждён. Проверьте сеть и состояние кошелька";

      setStatus({ kind: "error", message });
    } finally {
      pending.current = false;
    }
  }

  return (
    <div className="vote-page">
      <p className="vote-eyebrow">Один голос на адрес</p>
      <h1>Голосование</h1>
      <p className="vote-description">Выберите вариант и подтвердите транзакцию в кошельке</p>
      <section className="vote-card">
        <h2>{results?.[0] ?? "Предложение группы"}</h2>
        <p className="vote-address">
          {address ? `Аккаунт: ${address}` : "Подключите кошелёк в верхней панели"}
        </p>
        {address && chainId !== hardhat.id && <p role="alert">Выберите сеть Hardhat (31337)</p>}
        {hasVoted && <p className="vote-note">Этот адрес уже проголосовал</p>}
        <form onSubmit={submit}>
          <fieldset className="vote-choices" disabled={!ready || status?.kind === "loading"}>
            <legend>Ваш выбор</legend>
            <label>
              <input type="radio" name="choice" checked={choice === true} onChange={() => setChoice(true)} />
              За
            </label>
            <label>
              <input type="radio" name="choice" checked={choice === false} onChange={() => setChoice(false)} />
              Против
            </label>
          </fieldset>
          <button type="submit" className="vote-primary" disabled={!ready || choice === undefined || status?.kind === "loading"}>
            Отправить голос
          </button>
        </form>
        {status && (
          <div className={`vote-status vote-${status.kind}`} role={status.kind === "error" ? "alert" : "status"}>
            <strong>{status.message}</strong>
            {status.hash && <p className="vote-address">Хеш: {status.hash}</p>}
          </div>
        )}
        <Link href="/" className="vote-back">Посмотреть результаты</Link>
      </section>
    </div>
  );
}
