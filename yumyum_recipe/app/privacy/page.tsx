import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import Logo from "@/components/layout/Logo";
import { pageMetadata } from "@/lib/metadata";
import { APP_NAME } from "@/lib/site";

/**
 * 개인정보 처리방침 (「개인정보 보호법」 제30조, 개인정보보호위원회 작성지침 2025.4. 기준).
 * 로그인하지 않아도 볼 수 있음 (utils/supabase/middleware.ts의 보호 경로에 없음).
 * 헤더·사이드바가 없는 단독 페이지 (회원가입 전에도 읽을 수 있도록 (main) 그룹 밖에 둠).
 *
 * 처리 현황(수집 항목·위탁 업체·저장 지역)이 바뀌면 이 문서도 함께 고칠 것.
 */
export const metadata: Metadata = pageMetadata({
  title: "개인정보 처리방침",
  description: `${APP_NAME}의 개인정보 처리방침 안내 페이지입니다.`,
  path: "/privacy",
});

const SERVICE_NAME = APP_NAME;
const OPERATOR_NAME = "조재윤";
const CONTACT_EMAIL = "jycho980@gmail.com";

/**
 * 시행일. 내용을 바꾸면 새 시행일로 고치고, 시행 7일 전부터 서비스 안에 알릴 것.
 * (렌더링 시점의 날짜로 두면 시행일이 매일 바뀌어 언제부터 적용됐는지 알 수 없으므로 고정)
 */
const EFFECTIVE_DATE = "2026-11-27";

const SECTIONS = [
  "개인정보의 처리 목적",
  "처리하는 개인정보의 항목",
  "개인정보의 처리 및 보유 기간",
  "개인정보의 파기 절차 및 방법",
  "개인정보 처리업무의 위탁",
  "정보주체의 권리·의무 및 행사방법",
  "개인정보의 안전성 확보 조치",
  "개인정보 자동 수집 장치(쿠키)의 설치·운영 및 거부",
  "개인정보 보호책임자",
  "권익침해 구제방법",
  "개인정보 처리방침의 변경",
];

const REMEDY_AGENCIES = [
  { name: "개인정보분쟁조정위원회", phone: "1833-6972", url: "https://www.kopico.go.kr", label: "www.kopico.go.kr" },
  { name: "개인정보침해신고센터", phone: "118", url: "https://privacy.kisa.or.kr", label: "privacy.kisa.or.kr" },
  { name: "대검찰청", phone: "1301", url: "https://www.spo.go.kr", label: "www.spo.go.kr" },
  { name: "경찰청", phone: "182", url: "https://ecrm.police.go.kr", label: "ecrm.police.go.kr" },
];

function Section({ n, children }: { n: number; children: ReactNode }) {
  return (
    <section id={`s${n}`} className="scroll-mt-6">
      <h2 className="mb-3 text-[18px] leading-[1.4] font-bold sm:text-[20px]">
        {n}. {SECTIONS[n - 1]}
      </h2>
      <div className="flex flex-col gap-3 text-[15px] leading-[1.7]">{children}</div>
    </section>
  );
}

function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[480px] border-collapse text-[14px]">
        <thead className="bg-[var(--bg)]">
          <tr>
            {head.map((h) => (
              <th key={h} className="border border-[var(--border)] px-3 py-2 text-left font-bold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j} className="border border-[var(--border)] px-3 py-2 align-top">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const Email = () => (
  <a href={`mailto:${CONTACT_EMAIL}`} className="link font-bold">
    {CONTACT_EMAIL}
  </a>
);

export default function PrivacyPolicyPage() {
  return (
    <main className="mx-auto w-full max-w-[760px] px-4 py-8 sm:px-5 sm:py-12">
      <div className="mb-6 flex justify-center">
        <Logo />
      </div>

      <article className="card flex flex-col gap-10 p-6 sm:p-10">
        <header className="border-b border-[var(--border)] pb-6">
          <h1 className="text-[24px] leading-[1.3] font-bold sm:text-[28px]">개인정보 처리방침</h1>
          <p className="mt-2 text-[13px] text-[var(--text-sub)]">
            시행일: <time dateTime={EFFECTIVE_DATE}>{EFFECTIVE_DATE}</time>
          </p>
        </header>

        <p className="text-[15px] leading-[1.7]">
          {SERVICE_NAME}(이하 &quot;서비스&quot;)는 정보주체의 자유와 권리 보호를 위해 「개인정보 보호법」 및 관계
          법령이 정한 바를 준수하여 적법하게 개인정보를 처리하고 안전하게 관리하고 있습니다. 이에 「개인정보 보호법」
          제30조에 따라 정보주체에게 개인정보의 처리와 보호에 관한 절차 및 기준을 안내하고, 이와 관련한 고충을
          신속하고 원활하게 처리할 수 있도록 다음과 같이 개인정보 처리방침을 수립·공개합니다.
        </p>

        <nav aria-label="목차" className="rounded-[var(--radius-field)] bg-[var(--bg)] p-5">
          <h2 className="mb-3 text-[15px] font-bold">목차</h2>
          <ol className="list-decimal space-y-1 pl-5 text-[14px]">
            {SECTIONS.map((title, i) => (
              <li key={title}>
                <a href={`#s${i + 1}`} className="hover:underline">
                  {title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <Section n={1}>
          <p>
            서비스는 다음의 목적을 위하여 개인정보를 처리합니다. 처리하고 있는 개인정보는 다음의 목적 이외의 용도로는
            이용되지 않으며, 이용 목적이 변경되는 경우에는 「개인정보 보호법」 제18조에 따라 별도의 동의를 받는 등
            필요한 조치를 이행할 예정입니다.
          </p>
          <ol className="list-decimal space-y-2 pl-6">
            <li>
              <strong>회원 가입 및 관리</strong>: 회원 가입 의사 확인, 이메일 인증, 본인 식별·인증, 비밀번호 재설정,
              회원자격 유지·관리, 서비스 부정이용 방지
            </li>
            <li>
              <strong>서비스 제공</strong>: 이용자가 등록한 레시피·카테고리의 저장·조회·수정·삭제, 참고 동영상
              링크의 제목·썸네일 표시
            </li>
            <li>
              <strong>고충 처리</strong>: 정보주체의 문의사항 확인, 사실조사를 위한 연락·통지, 처리결과 통보
            </li>
          </ol>
        </Section>

        <Section n={2}>
          <p>
            <strong>법적 근거</strong>: 「개인정보 보호법」 제15조제1항제4호(계약의 체결·이행)
          </p>
          <Table
            head={["구분", "수집 항목", "수집 방법"]}
            rows={[
              ["이메일 회원가입 (필수)", "이메일 주소, 비밀번호(단방향 암호화하여 저장, 원문 보관하지 않음)", "회원가입 화면에서 이용자가 직접 입력"],
              ["카카오 로그인 (필수)", "카카오 회원번호, 카카오계정 이메일, 닉네임, 프로필 사진", "이용자가 카카오 로그인 시 동의한 범위에서 카카오로부터 제공받음"],
              ["서비스 이용", "레시피 이름·재료·조리 순서, 카테고리 이름, 참고 동영상 링크와 그 링크에서 가져온 제목·썸네일 주소", "이용자가 서비스 화면에서 직접 입력"],
              ["자동 수집", "IP 주소, 쿠키(로그인 세션), 접속 일시, 브라우저 종류", "서비스 이용 과정에서 자동으로 생성·수집"],
            ]}
          />
        </Section>

        <Section n={3}>
          <p>
            서비스는 법령에 따른 개인정보 보유·이용기간 또는 정보주체로부터 개인정보를 수집할 때 동의받은 보유·이용기간
            내에서 개인정보를 처리·보유합니다.
          </p>
          <Table
            head={["처리 목적", "보유 기간"]}
            rows={[
              ["회원 가입 및 관리", "회원 탈퇴 시까지"],
              ["서비스 제공 (레시피·카테고리)", "이용자가 삭제할 때 또는 회원 탈퇴 시까지 (탈퇴 시 함께 삭제)"],
              ["고충 처리", "처리 완료 시까지"],
            ]}
          />
          <p className="text-[13px] text-[var(--text-sub)]">
            다만, 관계 법령 위반에 따른 수사·조사가 진행 중인 경우 또는 관련 법령에 따른 보존 의무가 있는 경우에는 해당
            기간 종료 시까지 보유합니다.
          </p>
        </Section>

        <Section n={4}>
          <p>
            서비스는 개인정보 보유기간의 경과, 처리목적 달성 등 개인정보가 불필요하게 되었을 때에는 지체 없이 해당
            개인정보를 파기합니다.
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>파기 절차</strong>: 회원 탈퇴 요청 또는 보유기간 만료 시 즉시 파기하며, 회원 정보와 함께 이용자가
              등록한 레시피·카테고리도 삭제합니다.
            </li>
            <li>
              <strong>파기 방법</strong>: 전자적 파일은 복구 및 재생이 불가능한 방법으로 영구 삭제합니다.
            </li>
          </ul>
        </Section>

        <Section n={5}>
          <p>
            서비스는 원활한 서비스 운영을 위해 다음과 같이 개인정보 처리업무를 위탁하고 있습니다. 모든 위탁 업체는
            대한민국 리전(서울)에서 개인정보를 저장·처리합니다.
          </p>
          <Table
            head={["수탁업체", "위탁 업무", "처리 지역", "보유·이용 기간"]}
            rows={[
              ["Supabase Inc.", "회원 정보 저장 및 인증 처리, 인증·비밀번호 재설정 메일 발송, 데이터베이스 운영", "대한민국 (서울 리전)", "회원 탈퇴 또는 위탁계약 종료 시까지"],
              ["Vercel Inc.", "웹 서비스 호스팅 및 배포", "대한민국 (서울 리전)", "위탁계약 종료 시까지"],
            ]}
          />
          <p className="text-[13px] text-[var(--text-sub)]">
            서비스는 「개인정보 보호법」 제26조에 따라 위탁계약 시 개인정보의 안전한 처리를 위한 기술적·관리적
            보호조치, 재위탁 제한, 관리·감독, 손해배상 등 책임에 관한 사항을 정하고 수탁자가 개인정보를 안전하게
            처리하는지 감독하고 있습니다.
          </p>
        </Section>

        <Section n={6}>
          <p>정보주체는 서비스에 대해 언제든지 다음과 같은 개인정보 보호 관련 권리를 행사할 수 있습니다.</p>
          <ol className="list-decimal space-y-1 pl-6">
            <li>개인정보 열람 요구</li>
            <li>개인정보 정정·삭제 요구</li>
            <li>개인정보 처리정지 요구</li>
            <li>개인정보 처리에 대한 동의 철회(회원 탈퇴)</li>
          </ol>
          <p>
            권리 행사는 <Email />로 이메일을 보내 하실 수 있으며, 서비스는 이에 대해 지체 없이 조치하겠습니다. 레시피와
            카테고리는 서비스 화면에서 직접 수정·삭제할 수도 있습니다.
          </p>
        </Section>

        <Section n={7}>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>기술적 조치</strong>: 비밀번호 단방향 암호화 저장, HTTPS 통신 암호화, 데이터베이스 행 단위 접근
              제어(Row Level Security)로 본인의 데이터만 조회·수정·삭제할 수 있도록 제한
            </li>
            <li>
              <strong>관리적 조치</strong>: 개인정보 취급자를 운영자 1인으로 최소화, 정기적인 자체 점검
            </li>
            <li>
              <strong>물리적 조치</strong>: 국제 보안 인증(SOC 2)을 획득한 클라우드 인프라를 대한민국 리전에서 이용
            </li>
          </ul>
        </Section>

        <Section n={8}>
          <p>서비스는 로그인 상태를 유지하기 위해 쿠키(cookie)를 사용합니다.</p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>사용 목적</strong>: 로그인 세션 유지
            </li>
            <li>
              <strong>외부 콘텐츠</strong>: 레시피의 유튜브 영상 미리보기는 개인정보 보호 강화 모드
              (youtube-nocookie.com)로 표시하며, 이용자가 영상을 재생하면 Google이 자체 정책에 따라 쿠키를 설정할 수
              있습니다.
            </li>
            <li>
              <strong>거부 방법</strong>: 웹브라우저 설정의 개인정보 보호 및 보안 메뉴에서 쿠키 저장을 거부할 수
              있습니다. 다만, 쿠키 저장을 거부하면 로그인이 필요한 서비스를 이용할 수 없습니다.
            </li>
          </ul>
        </Section>

        <Section n={9}>
          <p>
            서비스는 개인정보 처리에 관한 업무를 총괄하여 책임지고, 개인정보 처리와 관련한 정보주체의 불만처리 및
            피해구제 등을 위하여 아래와 같이 개인정보 보호책임자를 지정하고 있습니다.
          </p>
          <div className="rounded-[var(--radius-field)] bg-[var(--bg)] p-4">
            <p>
              <strong>개인정보 보호책임자</strong>: {OPERATOR_NAME} (개인 운영)
            </p>
            <p>
              <strong>연락처</strong>: <Email />
            </p>
          </div>
        </Section>

        <Section n={10}>
          <p>정보주체는 개인정보 침해로 인한 구제를 받기 위하여 아래 기관에 분쟁 해결이나 상담 등을 신청할 수 있습니다.</p>
          <ul className="list-disc space-y-1 pl-6">
            {REMEDY_AGENCIES.map((a) => (
              <li key={a.name}>
                {a.name}: (국번없이) {a.phone} (
                <a href={a.url} target="_blank" rel="noopener noreferrer" className="link">
                  {a.label}
                </a>
                )
              </li>
            ))}
          </ul>
        </Section>

        <Section n={11}>
          <p>
            이 개인정보 처리방침은 {EFFECTIVE_DATE}부터 적용됩니다. 법령, 정책 또는 보안기술의 변경에 따라 내용이
            추가·삭제 및 수정될 경우에는 변경 사항을 시행일 7일 전부터 서비스 화면을 통해 알립니다.
          </p>
        </Section>
      </article>

      <p className="mt-6 text-center text-[13px]">
        <Link href="/" className="link font-bold">
          {SERVICE_NAME}로 돌아가기
        </Link>
      </p>
    </main>
  );
}
