import React, { useRef, useState } from 'react';
import PrintHeader from '../common/PrintHeader';
import SignatureBox from '../common/SignatureBox';
import { FormStepperBar, FormStepperNav } from '../common/FormStepper';
import { getHandSignatureProps, getSignatureProps } from '../../utils/approvals';
import { DEPARTMENTS } from '../../data/masterData';
import { useLanguage } from '../../i18n/LanguageContext';
import { Plus, Trash2, User, Package, ShieldCheck, Camera, Upload, X, ZoomIn, Image as ImageIcon } from 'lucide-react';

const MAX_EVIDENCE_PHOTOS = 6;

function compressEvidenceImage(file, errorMessages = {}) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(errorMessages.readError || 'Unable to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error(errorMessages.invalidError || 'Invalid image file'));
      img.onload = () => {
        const maxDim = 1280;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
        resolve(dataUrl);
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

export default function Form004AssetHandover({
  formData = {},
  onChange = () => {},
  readOnly = false,
  isDigitalSign = true,
  workflowApprovals = [],
}) {
  const { t } = useLanguage();
  const [currentStep, setCurrentStep] = useState(1);
  const [photoError, setPhotoError] = useState('');
  const [isProcessingPhotos, setIsProcessingPhotos] = useState(false);
  const [previewPhoto, setPreviewPhoto] = useState(null);
  const fileInputRef = useRef(null);

  const STEPS = [
    { id: 1, title: t('forms.f004.step1Title'), desc: t('forms.f004.step1Desc'), icon: User },
    { id: 2, title: t('forms.f004.step2Title'), desc: t('forms.f004.step2Desc'), icon: Package },
    { id: 3, title: t('forms.f004.step3Title'), desc: t('forms.f004.step3Desc'), icon: ShieldCheck },
  ];
  const data = {
    transferType: formData.transferType || 'receive', // 'receive' or 'return'
    employeeName: formData.employeeName || '',
    empId: formData.empId || '',
    position: formData.position || '',
    division: formData.division || 'สายงานบริหารและสนับสนุน',
    department: formData.department || DEPARTMENTS[0],
    requestDate: formData.requestDate || new Date().toISOString().split('T')[0],
    items: formData.items || [
      {
        no: 1,
        itemName: 'Notebook คอมพิวเตอร์พกพา',
        brandModel: 'Dell Latitude 3420',
        serialNo: 'CN-0K77X-72872',
        peripherals: 'Adapter ชาร์จไฟ, กระเป๋า',
        condition: 'ปกติ สมบูรณ์',
      },
    ],
    evidencePhotos: Array.isArray(formData.evidencePhotos) ? formData.evidencePhotos : [],
    approvals: {
      giverSign: '',
      giverDate: '',
      receiverSign: '',
      receiverDate: '',
      itInspectorSign: '',
      itInspectorDate: '',
      ...formData.approvals,
    },
  };

  const updateField = (key, val) => {
    if (readOnly) return;
    onChange({ ...data, [key]: val });
  };

  const updateItem = (index, field, value) => {
    if (readOnly) return;
    const newItems = [...data.items];
    newItems[index] = { ...newItems[index], [field]: value };
    onChange({ ...data, items: newItems });
  };

  const addItemRow = () => {
    if (readOnly) return;
    onChange({
      ...data,
      items: [
        ...data.items,
        {
          no: data.items.length + 1,
          itemName: '',
          brandModel: '',
          serialNo: '',
          peripherals: '',
          condition: 'ปกติ',
        },
      ],
    });
  };

  const removeItemRow = (index) => {
    if (readOnly || data.items.length <= 1) return;
    const newItems = data.items.filter((_, i) => i !== index).map((item, idx) => ({ ...item, no: idx + 1 }));
    onChange({ ...data, items: newItems });
  };

  const handlePhotoFiles = async (fileList) => {
    if (readOnly || !fileList || fileList.length === 0) return;
    setPhotoError('');
    const files = Array.from(fileList);
    const remaining = MAX_EVIDENCE_PHOTOS - data.evidencePhotos.length;
    if (remaining <= 0) {
      setPhotoError(t('forms.f004.errMaxPhotos').replace('{max}', MAX_EVIDENCE_PHOTOS));
      return;
    }

    const picked = files.slice(0, remaining);
    if (files.length > remaining) {
      setPhotoError(
        t('forms.f004.errRemainingPhotos')
          .replace('{remaining}', remaining)
          .replace('{max}', MAX_EVIDENCE_PHOTOS)
      );
    }

    setIsProcessingPhotos(true);
    try {
      const additions = [];
      for (const file of picked) {
        if (!file.type || !file.type.startsWith('image/')) {
          setPhotoError(t('forms.f004.errNotImage').replace('{name}', file.name));
          continue;
        }
        const dataUrl = await compressEvidenceImage(file, {
          readError: t('forms.f004.errReadImage'),
          invalidError: t('forms.f004.errInvalidImage'),
        });
        additions.push({
          id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: file.name,
          dataUrl,
          caption: '',
          uploadedAt: new Date().toISOString(),
        });
      }
      if (additions.length > 0) {
        onChange({ ...data, evidencePhotos: [...data.evidencePhotos, ...additions] });
      }
    } catch (err) {
      setPhotoError(err?.message || t('forms.f004.errUploadFailed'));
    } finally {
      setIsProcessingPhotos(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const updatePhotoCaption = (photoIdx, caption) => {
    if (readOnly) return;
    const nextPhotos = data.evidencePhotos.map((p, idx) => (idx === photoIdx ? { ...p, caption } : p));
    onChange({ ...data, evidencePhotos: nextPhotos });
  };

  const removePhoto = (photoIdx) => {
    if (readOnly) return;
    setPhotoError('');
    const nextPhotos = data.evidencePhotos.filter((_, idx) => idx !== photoIdx);
    onChange({ ...data, evidencePhotos: nextPhotos });
  };

  const isReceive = data.transferType === 'receive';

  const giverSig = getSignatureProps(
    workflowApprovals,
    isReceive ? ['IT_ACTION'] : ['REQUESTER'],
    {
      signerName: data.approvals.giverSign || (isReceive ? '' : data.employeeName),
      position: isReceive ? t('forms.common.itDeptRole') : data.position,
      date: data.approvals.giverDate || data.requestDate,
    },
    isDigitalSign,
  );
  const receiverSig = getSignatureProps(
    workflowApprovals,
    isReceive ? ['REQUESTER'] : ['IT_ACTION'],
    {
      signerName: data.approvals.receiverSign || (isReceive ? data.employeeName : ''),
      position: isReceive ? data.position : t('forms.common.itDeptRole'),
      date: data.approvals.receiverDate || data.requestDate,
    },
    isDigitalSign,
  );
  // ไม่มีขั้นตอน workflow เฉพาะสำหรับผู้ตรวจสอบทรัพย์สิน → ไม่สร้างชื่อ/ตราขึ้นมาเอง
  const itInspectorSig = getSignatureProps(
    [],
    [],
    {
      signerName: data.approvals.itInspectorSign,
      position: t('forms.f004.sigInspectorPos'),
      date: data.approvals.itInspectorDate || data.requestDate,
    },
    isDigitalSign,
  );

  return (
    <div className="bg-white p-6 sm:p-8 rounded-xl shadow-xs border border-slate-200 a4-print-container">
      {/* Header */}
      <PrintHeader
        formCode="IMH-IT-004"
        titleTh={isReceive ? 'แบบฟอร์มรับทรัพย์สินอุปกรณ์ไอทีของบริษัท' : 'แบบฟอร์มส่งคืนทรัพย์สินอุปกรณ์ไอทีของบริษัท'}
        titleEn={isReceive ? 'IT Asset Handover Form' : 'IT Asset Return Form'}
      />

      <FormStepperBar steps={STEPS} currentStep={currentStep} onStepClick={setCurrentStep} />

      {/* Step 1: ข้อมูลผู้รับ/คืน & ประเภท */}
      <div className={`mb-5 print:mb-3 ${currentStep === 1 ? 'block' : 'hidden print:block'}`}>
        {/* Transfer Type Selector (Screen only) */}
        <div className="no-print mb-4 flex items-center justify-center gap-4 bg-slate-100 p-2 rounded-lg">
        <label className="flex items-center gap-2 cursor-pointer font-bold text-sm text-slate-800">
          <input
            type="radio"
            name="transferType"
            value="receive"
            disabled={readOnly}
            checked={isReceive}
            onChange={() => updateField('transferType', 'receive')}
            className="text-emerald-600 focus:ring-emerald-500"
          />
          <span>{t('forms.f004.radioReceive')}</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer font-bold text-sm text-slate-800">
          <input
            type="radio"
            name="transferType"
            value="return"
            disabled={readOnly}
            checked={!isReceive}
            onChange={() => updateField('transferType', 'return')}
            className="text-amber-600 focus:ring-amber-500"
          />
          <span>{t('forms.f004.radioReturn')}</span>
        </label>
      </div>

      {/* Intro Statement */}
      <div className="text-xs text-slate-700 mb-4 bg-slate-50 p-2.5 rounded border border-slate-200 print:bg-transparent print:border-none print:p-0">
        {isReceive ? t('forms.f004.introReceive') : t('forms.f004.introReturn')}
      </div>

      {/* Section 1: ข้อมูลผู้ได้รับ/ส่งมอบทรัพย์สิน */}
      <div className="mb-5">
        <div className="bg-slate-100 px-3 py-1.5 rounded font-bold text-slate-800 text-xs sm:text-sm mb-3 flex items-center justify-between border-l-4 border-emerald-600 print:bg-slate-200">
          <span>{isReceive ? t('forms.f004.sec1ReceiveTitle') : t('forms.f004.sec1ReturnTitle')}</span>
          <span className="text-xs font-normal text-slate-500 print:text-black">
            {t('forms.f004.sec1Sub')}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div className="sm:col-span-2">
            <label className="block text-slate-600 font-medium mb-1">{t('forms.common.fullNameWithTitle')}</label>
            <input
              type="text"
              placeholder={t('forms.f004.employeeNamePlaceholder')}
              disabled={readOnly}
              value={data.employeeName}
              onChange={(e) => updateField('employeeName', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">{t('forms.common.empId')}</label>
            <input
              type="text"
              placeholder={t('forms.f004.empIdPlaceholder')}
              disabled={readOnly}
              value={data.empId}
              onChange={(e) => updateField('empId', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs font-mono disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">{t('forms.common.position')}</label>
            <input
              type="text"
              disabled={readOnly}
              value={data.position}
              onChange={(e) => updateField('position', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">{t('forms.common.division')}</label>
            <input
              type="text"
              disabled={readOnly}
              value={data.division}
              onChange={(e) => updateField('division', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs disabled:bg-slate-50"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">{t('forms.common.deptShort')}</label>
            <select
              disabled={readOnly}
              value={data.department}
              onChange={(e) => updateField('department', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs disabled:bg-slate-50"
            >
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-slate-600 font-medium mb-1">{t('forms.common.docDate')}</label>
            <input
              type="date"
              disabled={readOnly}
              value={data.requestDate}
              onChange={(e) => updateField('requestDate', e.target.value)}
              className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs disabled:bg-slate-50"
            />
          </div>
        </div>
      </div>
    </div>

      {/* Step 2: รายละเอียดทรัพย์สิน (ตาราง) & เงื่อนไข */}
      <div className={`mb-5 print:mb-3 ${currentStep === 2 ? 'block' : 'hidden print:block'}`}>
        <div className="mb-5">
          <div className="flex items-center justify-between mb-2">
          <span className="font-bold text-slate-800 text-xs sm:text-sm">{t('forms.f004.assetTableTitle')}</span>
          {!readOnly && (
            <button
              type="button"
              onClick={addItemRow}
              className="no-print inline-flex items-center gap-1 text-xs text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded font-medium border border-emerald-200"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t('forms.f004.addRowBtn')}</span>
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-slate-300 text-xs text-left print-table">
            <thead>
              <tr className="bg-slate-100 text-slate-800 print:bg-slate-200">
                <th className="border border-slate-300 p-2 text-center w-10">{t('forms.f004.colNo')}</th>
                <th className="border border-slate-300 p-2 min-w-[140px]">{t('forms.f004.colItemName')}</th>
                <th className="border border-slate-300 p-2 min-w-[120px]">{t('forms.f004.colBrandModel')}</th>
                <th className="border border-slate-300 p-2 min-w-[130px]">{t('forms.f004.colSerialNo')}</th>
                <th className="border border-slate-300 p-2 min-w-[140px]">{t('forms.f004.colPeripherals')}</th>
                <th className="border border-slate-300 p-2 min-w-[100px]">{t('forms.f004.colCondition')}</th>
                {!readOnly && <th className="border border-slate-300 p-2 text-center w-12 no-print print:hidden">{t('forms.common.actions')}</th>}
              </tr>
            </thead>
            <tbody>
              {data.items.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50">
                  <td className="border border-slate-300 p-1 text-center font-bold text-slate-600">
                    {item.no}
                  </td>
                  <td className="border border-slate-300 p-1">
                    <input
                      type="text"
                      placeholder={t('forms.f004.itemNamePlaceholder')}
                      disabled={readOnly}
                      value={item.itemName}
                      onChange={(e) => updateItem(idx, 'itemName', e.target.value)}
                      className="w-full px-1.5 py-1 border border-transparent hover:border-slate-300 focus:border-emerald-500 rounded text-xs"
                    />
                  </td>
                  <td className="border border-slate-300 p-1">
                    <input
                      type="text"
                      placeholder={t('forms.f004.brandModelPlaceholder')}
                      disabled={readOnly}
                      value={item.brandModel}
                      onChange={(e) => updateItem(idx, 'brandModel', e.target.value)}
                      className="w-full px-1.5 py-1 border border-transparent hover:border-slate-300 focus:border-emerald-500 rounded text-xs"
                    />
                  </td>
                  <td className="border border-slate-300 p-1">
                    <input
                      type="text"
                      placeholder={t('forms.f004.serialNoPlaceholder')}
                      disabled={readOnly}
                      value={item.serialNo}
                      onChange={(e) => updateItem(idx, 'serialNo', e.target.value)}
                      className="w-full px-1.5 py-1 border border-transparent hover:border-slate-300 focus:border-emerald-500 rounded text-xs font-mono"
                    />
                  </td>
                  <td className="border border-slate-300 p-1">
                    <input
                      type="text"
                      placeholder={t('forms.f004.peripheralsPlaceholder')}
                      disabled={readOnly}
                      value={item.peripherals}
                      onChange={(e) => updateItem(idx, 'peripherals', e.target.value)}
                      className="w-full px-1.5 py-1 border border-transparent hover:border-slate-300 focus:border-emerald-500 rounded text-xs"
                    />
                  </td>
                  <td className="border border-slate-300 p-1">
                    <input
                      type="text"
                      placeholder={t('forms.f004.conditionPlaceholder')}
                      disabled={readOnly}
                      value={item.condition}
                      onChange={(e) => updateItem(idx, 'condition', e.target.value)}
                      className="w-full px-1.5 py-1 border border-transparent hover:border-slate-300 focus:border-emerald-500 rounded text-xs"
                    />
                  </td>
                  {!readOnly && (
                    <td className="border border-slate-300 p-1 text-center no-print print:hidden">
                      <button
                        type="button"
                        onClick={() => removeItemRow(idx)}
                        disabled={data.items.length <= 1}
                        className="text-slate-400 hover:text-rose-600 disabled:opacity-30"
                      >
                        <Trash2 className="w-3.5 h-3.5 inline" />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Evidence Photos Section (รูปถ่ายหลักฐานอุปกรณ์) */}
      <div className="mb-5 print:mb-4">
        <div className="bg-slate-100 px-3 py-1.5 rounded font-bold text-slate-800 text-xs sm:text-sm mb-2.5 flex items-center justify-between border-l-4 border-emerald-600 print:bg-slate-200">
          <span className="inline-flex items-center gap-1.5">
            <Camera className="w-4 h-4 text-emerald-700" />
            <span>{t('forms.f004.photosTitle')}</span>
            <span className="text-rose-600 no-print">*</span>
          </span>
          <span
            className={`text-[11px] font-bold px-2 py-0.5 rounded-full no-print ${
              data.evidencePhotos.length > 0
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-amber-100 text-amber-800'
            }`}
          >
            {data.evidencePhotos.length > 0
              ? t('forms.f004.photosAttachedBadge')
                  .replace('{count}', data.evidencePhotos.length)
                  .replace('{max}', MAX_EVIDENCE_PHOTOS)
              : t('forms.f004.photosRequiredBadge')}
          </span>
        </div>

        {!readOnly && data.evidencePhotos.length < MAX_EVIDENCE_PHOTOS && (
          <div
            onDragOver={(e) => {
              e.preventDefault();
            }}
            onDrop={(e) => {
              e.preventDefault();
              handlePhotoFiles(e.dataTransfer.files);
            }}
            onClick={() => fileInputRef.current?.click()}
            className="no-print mb-3 border-2 border-dashed border-emerald-300 hover:border-emerald-500 bg-emerald-50/40 hover:bg-emerald-50 rounded-xl p-4 text-center cursor-pointer transition-colors"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              capture="environment"
              onChange={(e) => handlePhotoFiles(e.target.files)}
              className="hidden"
            />
            <div className="flex flex-col items-center gap-1.5">
              <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <Upload className="w-5 h-5" />
              </div>
              <p className="text-xs font-bold text-slate-800">
                {isProcessingPhotos ? t('forms.f004.photosProcessing') : t('forms.f004.photosDropPrompt')}
              </p>
              <p className="text-[11px] text-slate-500">
                {t('forms.f004.photosHint').replace('{max}', MAX_EVIDENCE_PHOTOS)}
              </p>
            </div>
          </div>
        )}

        {photoError && (
          <div className="no-print mb-3 px-3 py-2 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
            {photoError}
          </div>
        )}

        {data.evidencePhotos.length === 0 ? (
          <div className="p-4 border border-dashed border-slate-300 rounded-lg text-center text-xs text-slate-400">
            <ImageIcon className="w-6 h-6 mx-auto mb-1 text-slate-300" />
            <span>{t('forms.f004.photosEmpty')}</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 print:grid-cols-2 print:gap-2.5">
            {data.evidencePhotos.map((photo, idx) => (
              <div
                key={photo.id || idx}
                className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-2xs print:border-slate-700 print:rounded-md print:shadow-none print:break-inside-avoid"
              >
                <div className="relative bg-slate-100 h-40 print:h-36 flex items-center justify-center overflow-hidden group">
                  <img
                    src={photo.dataUrl}
                    alt={photo.caption || photo.name || t('forms.f004.photoAltFallback').replace('{n}', idx + 1)}
                    onClick={() => setPreviewPhoto(photo)}
                    className="w-full h-full object-contain cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={() => setPreviewPhoto(photo)}
                    title={t('forms.f004.photoZoomTitle')}
                    className="no-print absolute bottom-2 right-2 p-1.5 rounded-lg bg-slate-900/70 text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                  {!readOnly && (
                    <button
                      type="button"
                      onClick={() => removePhoto(idx)}
                      title={t('forms.f004.photoRemoveTitle')}
                      className="no-print absolute top-2 right-2 p-1 rounded-full bg-rose-600 hover:bg-rose-700 text-white shadow-xs cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-slate-900/70 text-white text-[10px] font-bold">
                    {t('forms.f004.photoBadge').replace('{n}', idx + 1)}
                  </span>
                </div>
                <div className="p-2 border-t border-slate-100 text-xs">
                  {readOnly ? (
                    <p className="text-slate-700 font-medium truncate">
                      {photo.caption || photo.name || t('forms.f004.photoAltFallback').replace('{n}', idx + 1)}
                    </p>
                  ) : (
                    <>
                      <input
                        type="text"
                        value={photo.caption || ''}
                        onChange={(e) => updatePhotoCaption(idx, e.target.value)}
                        placeholder={t('forms.f004.photoCaptionPlaceholder').replace('{n}', idx + 1)}
                        className="no-print w-full px-2 py-1 text-[11px] border border-slate-200 rounded focus:ring-1 focus:ring-emerald-500"
                      />
                      <p className="hidden print:block text-[10px] text-slate-800 font-medium">
                        {t('forms.f004.photoPrintLabel').replace('{n}', idx + 1)} {photo.caption || photo.name || '-'}
                      </p>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Legal & Liability Notice */}
      <div className="p-3 bg-slate-50 border border-slate-200 rounded text-[11px] text-slate-600 mb-6 leading-relaxed print:bg-white print:border-slate-800">
        <p className="font-bold text-slate-800 mb-0.5">{t('forms.f004.termsTitle')}</p>
        <p>{t('forms.f004.termsLine1')}</p>
        <p>{t('forms.f004.termsLine2')}</p>
      </div>
    </div>

      {/* Step 3: Signatures (ผู้ส่งมอบ, ผู้รับมอบ, เจ้าหน้าที่ IT ตรวจสอบ) */}
      <div className={`mb-5 print:mb-3 ${currentStep === 3 ? 'block' : 'hidden print:block'}`}>
        <div className="bg-slate-100 px-3 py-1.5 rounded font-bold text-slate-800 text-xs sm:text-sm mb-3 flex items-center justify-between border-l-4 border-emerald-600 print:bg-slate-200">
          <span>{t('forms.f004.sec3Title')}</span>
          <span className="text-xs font-normal text-slate-500 print:text-black">
            {t('forms.f004.sec3Sub')}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <SignatureBox
            title={isReceive ? t('forms.f004.sigGiverReceiveTitle') : t('forms.f004.sigGiverReturnTitle')}
            {...giverSig}
            {...getHandSignatureProps(formData, onChange, readOnly, isReceive ? 'giverSignatureImage' : 'requesterSignatureImage')}
          />
          <SignatureBox
            title={isReceive ? t('forms.f004.sigReceiverReceiveTitle') : t('forms.f004.sigReceiverReturnTitle')}
            {...receiverSig}
            {...getHandSignatureProps(formData, onChange, readOnly, isReceive ? 'requesterSignatureImage' : 'receiverSignatureImage')}
          />
          <SignatureBox title={t('forms.f004.sigInspectorTitle')} {...itInspectorSig} />
        </div>
      </div>

      <FormStepperNav
        currentStep={currentStep}
        totalSteps={3}
        onPrev={() => setCurrentStep((prev) => Math.max(1, prev - 1))}
        onNext={() => setCurrentStep((prev) => Math.min(3, prev + 1))}
        nextLabel={STEPS[currentStep]?.title}
      />

      {/* Photo Lightbox Preview Modal */}
      {previewPhoto && (
        <div
          onClick={() => setPreviewPhoto(null)}
          className="no-print fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl border border-slate-200"
          >
            <div className="px-4 py-2.5 border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 truncate">
                {previewPhoto.caption || previewPhoto.name || t('forms.f004.photoLightboxFallback')}
              </span>
              <button
                type="button"
                onClick={() => setPreviewPhoto(null)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-slate-950 p-3 flex items-center justify-center max-h-[75vh]">
              <img
                src={previewPhoto.dataUrl}
                alt={previewPhoto.caption || previewPhoto.name || t('forms.f004.photoLightboxFallback')}
                className="max-h-[70vh] w-auto object-contain rounded"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
