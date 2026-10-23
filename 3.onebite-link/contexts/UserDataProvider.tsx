"use client";

import { useEffect, useState } from "react";
import { FolderProvider } from "@/contexts/FolderContext";
import { LinkProvider } from "@/contexts/LinkContext";
import { createClient } from "@/utils/supabase/client";

const supabase = createClient();

// 현재 로그인된 사용자의 링크·폴더 데이터를 제공한다.
// 계정이 바뀌면(로그인·로그아웃·다른 계정으로 로그인) key가 달라져 Provider가 새로 마운트되므로,
// 이전 사용자의 데이터가 비워지고 새 사용자의 데이터를 처음부터 다시 불러온다.
export function UserDataProvider({ children }: { children: React.ReactNode }) {
  // undefined: 세션 확인 전, null: 로그아웃 상태
  const [userId, setUserId] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    // 구독 직후 INITIAL_SESSION 이벤트로 현재 세션을 한 번 전달받는다.
    // 토큰 갱신처럼 사용자가 그대로인 이벤트는 같은 값이라 다시 렌더링되지 않는다.
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user.id ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  const key = userId ?? "guest";

  return (
    <LinkProvider key={key} userId={userId ?? null}>
      <FolderProvider userId={userId ?? null}>{children}</FolderProvider>
    </LinkProvider>
  );
}
