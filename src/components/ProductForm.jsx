import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { groupBy, unitName } from '../format.js';
import { ALLERGENS, labelOf } from '../options.js';
import { shrinkPhoto } from '../photo.js';
import Choices from './Choices.jsx';
import Field from './Field.jsx';
import ProductPhoto from './ProductPhoto.jsx';
import SaveForm from './SaveForm.jsx';

const emptyForm = { ingredient_id: '', name: '', pack_label: '', pack_size: '', price: '', stock: '', description: '' };

function readForm(form, allergens) {
  const product = {
    ingredient_id: Number(form.ingredient_id),
    name: form.name.trim(),
    pack_label: form.pack_label.trim(),
    pack_size: Number(form.pack_size),
    price: Number(form.price),
    stock: Number(form.stock),
    description: form.description.trim(),
    extra_allergens: allergens
  };

  if (!product.ingredient_id) throw new Error('Please choose an ingredient.');
  if (product.name.length < 2) throw new Error('Product name must be at least 2 characters.');
  if (!product.pack_label) throw new Error('Pack label is required, for example 1 kg.');
  if (!(product.pack_size > 0)) throw new Error('Pack size must be a number above 0.');
  if (!(product.price > 0) || !/^\d+(\.\d{1,2})?$/.test(form.price.trim())) throw new Error('Price must be above 0 with at most two decimal places.');
  if (!form.stock.trim() || !Number.isInteger(product.stock) || product.stock < 0) throw new Error('Stock must be a whole number, 0 or more.');
  return product;
}

// The photo is only sent when the product is saved. `photo` is a new file, null to remove the old one, or undefined to keep it.
function PhotoField({ product, photo, onChange }) {
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!photo) {
      setPreview('');
      return undefined;
    }
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  async function handleFile(event) {
    const [file] = event.target.files;
    event.target.value = '';
    if (!file) {
      return;
    }
    setError('');
    try {
      onChange(await shrinkPhoto(file));
    } catch (err) {
      setError(err.message);
    }
  }

  const keepsPhoto = photo === undefined && Boolean(product?.photo_version);
  return (
    <div className="field photo-field">
      <label htmlFor="photo">Photo (optional)</label>
      <div className="photo-row">
        {preview ? <img className="product-photo large" src={preview} alt="New product photo" />
          : keepsPhoto ? <ProductPhoto id={product.id} version={product.photo_version} className="product-photo large" />
            : <span className="product-photo large" aria-hidden="true">No photo</span>}
        <div>
          <input id="photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFile} />
          <p className="field-hint">JPG, PNG or WebP. Large photos are made smaller for you.</p>
          {(photo || keepsPhoto) && <button type="button" className="btn btn-danger-soft" onClick={() => onChange(null)}>Remove photo</button>}
        </div>
      </div>
      {error && <p className="field-error" role="alert">{error}</p>}
    </div>
  );
}

export default function ProductForm({ product, ingredients, onSaved, onCancel }) {
  const [form, setForm] = useState(() => (product
    ? Object.fromEntries(Object.keys(emptyForm).map((key) => [key, String(product[key] ?? '')]))
    : emptyForm));
  const [allergens, setAllergens] = useState(product?.extra_allergens || []);
  const [photo, setPhoto] = useState(undefined);
  // Set once a new product is saved, so trying a failed photo again does not add the product twice.
  const [savedId, setSavedId] = useState(product?.id);
  const ingredient = ingredients.find((item) => String(item.id) === form.ingredient_id);
  const field = (name) => ({ id: name, value: form[name], onChange: (value) => setForm((current) => ({ ...current, [name]: value })) });

  async function handleSave() {
    const saved = await api('/api/my-store/products' + (savedId ? '/' + savedId : ''), {
      method: savedId ? 'PUT' : 'POST',
      body: JSON.stringify(readForm(form, allergens))
    });
    setSavedId(saved.product.id);
    const photoPath = '/api/my-store/products/' + saved.product.id + '/photo';
    if (photo) {
      await api(photoPath, { method: 'PUT', body: photo, headers: { 'Content-Type': photo.type } });
    } else if (photo === null && product?.photo_version) {
      await api(photoPath, { method: 'DELETE' });
    }
    onSaved();
  }

  return (
    <SaveForm onSave={handleSave} label="Save product" onCancel={onCancel}>
      <PhotoField product={product} photo={photo} onChange={setPhoto} />
      <div className="product-fields">
        <div className="field">
          <label htmlFor="ingredient_id">Ingredient</label>
          <select id="ingredient_id" value={form.ingredient_id} onChange={(event) => field('ingredient_id').onChange(event.target.value)}>
            <option value="">Choose an ingredient</option>
            {groupBy(ingredients, 'category').map(([category, items]) => (
              <optgroup key={category} label={category}>
                {items.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </optgroup>
            ))}
          </select>
        </div>
        <Field label="Product name" maxLength={120} {...field('name')} />
        <Field label="Pack label" placeholder="e.g. 1 kg" maxLength={30} {...field('pack_label')} />
        <Field label={'Pack size' + (ingredient ? ' (' + unitName(ingredient.unit) + ')' : '')} inputMode="decimal" placeholder="1000" {...field('pack_size')} />
        <Field label="Price (JOD)" inputMode="decimal" placeholder="1.25" {...field('price')} />
        <Field label="Packs in stock" inputMode="numeric" {...field('stock')} />
      </div>
      <Choices
        legend="Also contains"
        options={ALLERGENS.filter(([key]) => !ingredient?.allergens.includes(key))}
        selected={allergens}
        onChange={setAllergens}
        hint={(ingredient?.allergens.length ? 'This ingredient already counts as ' + ingredient.allergens.map((key) => labelOf(ALLERGENS, key).toLowerCase()).join(' and ') + '. ' : '')
          + 'Tick allergens on the label that the ingredient itself does not have. Shoppers with these allergies will not get this product.'}
      />
      <Field label="Description (optional)" multiline rows={3} maxLength={500} {...field('description')} />
    </SaveForm>
  );
}
