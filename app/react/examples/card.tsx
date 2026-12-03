import { Card, CardContent, CardFooter, CardImage, CardLink, CardTitle } from '@dads-ui/react/card';

const landscape = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="398" height="160" viewBox="0 0 398 160"><path fill="#dcf0ff" d="M0 0h398v160H0z"/><circle cx="294" cy="38" r="22" fill="#ffd43d"/><path fill="#51b883" d="m0 130 95-82 91 67 82-50 130 81v14H0z"/></svg>')}`;

export default function CardExample() {
  return (
    <div className="grid gap-6">
      <Card aria-labelledby="walk-card-title">
        <CardLink href="#walk-details">
          <CardImage src={landscape} alt="" width={398} height={160} />
          <CardTitle id="walk-card-title">里山の観察会</CardTitle>
        </CardLink>
        <CardContent>
          <p>案内人と一緒に春の草花を探します。</p>
          <CardFooter>
            <a className="underline" href="#meeting-point">
              集合場所を確認する
            </a>
          </CardFooter>
        </CardContent>
      </Card>
      <section id="walk-details" tabIndex={-1}>
        <h2>観察会の内容</h2>
        <p>散策路を一時間ほど歩きます。</p>
      </section>
      <section id="meeting-point" tabIndex={-1}>
        <h2>集合場所</h2>
        <p>公園南口の案内板前です。</p>
      </section>
    </div>
  );
}
