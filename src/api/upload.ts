import { refusal } from './client';
import { one } from './envelope';
import { type Application, application, type DocumentKind } from './platform-schemas';
import { type OwnPhoto, type OwnProduct, ownPhoto, ownProduct } from './schemas';

/** Hears how much is on its way, from 0 to 1. */
export type OnProgress = (part: number) => void;

/** Sends one picture as it is. `fetch` cannot say how much of it has gone, so this is the older way to send. */
function upload(path: string, file: Blob, onProgress: OnProgress): Promise<unknown> {
  return new Promise((done, fail) => {
    const request = new XMLHttpRequest();
    request.open('POST', `/api/v1${path}`);
    request.setRequestHeader('content-type', file.type);
    request.responseType = 'json';
    request.upload.onprogress = ({ loaded, total }) => onProgress(total > 0 ? loaded / total : 0);
    request.onload = () => {
      if (request.status < 300) done(request.response);
      else fail(refusal(request.status, request.response));
    };
    request.onerror = () => fail(refusal(0));
    request.onabort = () => fail(refusal(0));
    request.send(file);
  });
}

export const uploadFarmPhoto = async (file: Blob, onProgress: OnProgress): Promise<OwnPhoto> =>
  one(ownPhoto).parse(await upload('/farm/photos', file, onProgress));

/** A picture of a paper, for the application of this person. Only they and the admin ever get it back. */
export const uploadDocument = async (
  kind: DocumentKind,
  file: Blob,
  onProgress: OnProgress,
): Promise<Application> =>
  one(application).parse(await upload(`/application/documents?kind=${kind}`, file, onProgress));

/** The photo of one product. From a farm it waits for Freshbee, and from Freshbee it is part of the offer. */
export const uploadProductPhoto = async (
  by: 'farm' | 'staff',
  id: string,
  photo: Blob,
): Promise<OwnProduct> => one(ownProduct).parse(await upload(`/${by}/products/${id}/photo`, photo, () => {}));
