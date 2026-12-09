import Link from "next/link";
export default function NotFound() {
  return (
    <section className="card narrow">
      <h1>페이지를 찾을 수 없어요</h1>
      <p className="desc">주소가 바뀌었거나 지워진 글일 수 있어요.</p>
      <p><Link href="/" className="btn">처음으로 돌아가기</Link></p>
    </section>
  );
}
