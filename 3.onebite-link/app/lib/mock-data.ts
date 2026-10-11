export type Folder = {
  id: string;
  name: string;
  count: number;
};

export type BookmarkLink = {
  id: string;
  title: string;
  description: string;
  url: string;
  folderId: string;
  accentColor?: string;
  thumbnail?: string;
};

export const folders: Folder[] = [
  { id: "dev", name: "개발", count: 4 },
  { id: "design", name: "디자인", count: 2 },
  { id: "news", name: "뉴스", count: 3 },
  { id: "youtube", name: "유튜브", count: 3 },
];

export const links: BookmarkLink[] = [
  {
    id: "1",
    title: "Next.js Documentation",
    description: "Next.js의 App Router와 최신 기능을 학습할 수 있는 공식 문서입니다.",
    url: "nextjs.org",
    folderId: "dev",
    accentColor: "bg-zinc-900",
  },
  {
    id: "2",
    title: "MDN Web Docs",
    description: "웹 표준 기술에 대한 신뢰할 수 있는 레퍼런스 문서 모음입니다.",
    url: "developer.mozilla.org",
    folderId: "dev",
    accentColor: "bg-blue-600",
  },
  {
    id: "3",
    title: "TypeScript Handbook",
    description: "타입스크립트의 핵심 개념을 처음부터 차근차근 설명합니다.",
    url: "typescriptlang.org",
    folderId: "dev",
    accentColor: "bg-sky-600",
  },
  {
    id: "4",
    title: "GitHub",
    description: "코드를 호스팅하고 협업할 수 있는 개발자 필수 플랫폼입니다.",
    url: "github.com",
    folderId: "dev",
    accentColor: "bg-neutral-800",
  },
  {
    id: "5",
    title: "Dribbble",
    description: "전 세계 디자이너들의 영감을 얻을 수 있는 쇼케이스 사이트입니다.",
    url: "dribbble.com",
    folderId: "design",
    accentColor: "bg-pink-500",
  },
  {
    id: "6",
    title: "Figma",
    description: "협업 기반의 인터페이스 디자인 툴입니다.",
    url: "figma.com",
    folderId: "design",
    accentColor: "bg-purple-600",
  },
  {
    id: "7",
    title: "BBC News",
    description: "전 세계 주요 뉴스를 실시간으로 전달하는 글로벌 뉴스 매체입니다.",
    url: "bbc.com/news",
    folderId: "news",
    accentColor: "bg-red-600",
  },
  {
    id: "8",
    title: "연합뉴스",
    description: "국내 최대 통신사가 제공하는 빠르고 정확한 뉴스 서비스입니다.",
    url: "yna.co.kr",
    folderId: "news",
    accentColor: "bg-blue-700",
  },
  {
    id: "9",
    title: "Google News",
    description: "다양한 언론사의 뉴스를 한곳에 모아 볼 수 있는 뉴스 애그리게이터입니다.",
    url: "news.google.com",
    folderId: "news",
    accentColor: "bg-yellow-500",
  },
  {
    id: "10",
    title: "YouTube",
    description: "동영상을 시청하고 공유할 수 있는 세계 최대의 동영상 플랫폼입니다.",
    url: "youtube.com",
    folderId: "youtube",
    accentColor: "bg-red-500",
  },
  {
    id: "11",
    title: "YouTube Music",
    description: "음악과 뮤직비디오를 감상할 수 있는 유튜브의 음악 스트리밍 서비스입니다.",
    url: "music.youtube.com",
    folderId: "youtube",
    accentColor: "bg-rose-500",
  },
  {
    id: "12",
    title: "YouTube Studio",
    description: "크리에이터가 채널과 동영상을 관리할 수 있는 스튜디오 도구입니다.",
    url: "studio.youtube.com",
    folderId: "youtube",
    accentColor: "bg-neutral-700",
  },
];
