import { FileUpload } from '@dads-ui/react/file-upload';

export default function FileUploadFixture() {
  return (
    <>
      <FileUpload label="主資料" name="primary" multiple />
      <FileUpload label="補足資料" name="supplement" multiple />
      <form>
        <FileUpload
          label="差し替え書類"
          name="attachment"
          existingName="stored-id"
          required
          dropArea="none"
          defaultExistingFiles={[{ id: 'old-id', name: 'stored.pdf', size: 20 }]}
        />
        <button type="reset">差し替えを取り消す</button>
      </form>
    </>
  );
}
