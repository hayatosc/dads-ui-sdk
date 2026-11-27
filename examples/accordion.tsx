import { Accordion } from '@dads-ui/react/accordion';

export default function Example() {
  return (
    <>
      <Accordion
        summary="図書館カードを作るには"
        backLinkLabel="「図書館カードを作るには」の先頭へ戻る"
      >
        <p>住所のわかる本人確認書類を持って、貸出カウンターへお越しください。</p>
      </Accordion>
      <Accordion summary="本を返すには">
        <p>開館中はカウンターへ、閉館後は入口の返却ポストへお返しください。</p>
      </Accordion>
    </>
  );
}
