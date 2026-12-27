import { photoUrl } from '../api.js';

export default function ProductPhoto({ id, version, className = 'product-photo' }) {
  return version ? <img className={className} src={photoUrl(id, version)} alt="" loading="lazy" /> : null;
}
