"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FaucetButton, RainbowKitCustomConnectButton } from "~~/components/scaffold-eth";

export const Header = () => {
  const pathname = usePathname();

  return (
    <header className="vote-header">
      <Link href="/" className="vote-brand">Голос группы</Link>
      <nav aria-label="Основное меню">
        <Link href="/" aria-current={pathname === "/" ? "page" : undefined}>Результаты</Link>
        <Link href="/vote" aria-current={pathname === "/vote" ? "page" : undefined}>Голосование</Link>
      </nav>
      <div className="vote-wallet">
        <FaucetButton />
        <RainbowKitCustomConnectButton />
      </div>
    </header>
  );
};
