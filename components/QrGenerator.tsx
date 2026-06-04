"use client";

import { ChangeEvent, useMemo, useRef, useState } from "react";
import { toPng } from "html-to-image";
import {
  Download,
  ImagePlus,
  Link2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
  Type,
  UploadCloud,
  Wifi,
  X,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";

type QrType = "website" | "whatsapp" | "phone" | "sms" | "email" | "wifi" | "text" | "location";
type SecurityType = "WPA" | "WEP" | "nopass";

type QrFormData = {
  websiteUrl: string;
  whatsappPhone: string;
  whatsappMessage: string;
  phoneNumber: string;
  smsPhone: string;
  smsMessage: string;
  emailAddress: string;
  emailSubject: string;
  emailBody: string;
  wifiSsid: string;
  wifiPassword: string;
  wifiSecurity: SecurityType;
  plainText: string;
  latitude: string;
  longitude: string;
};

const acceptedImageTypes = ["image/png", "image/jpeg", "image/jpg", "image/webp"];

const qrTypes: Array<{ type: QrType; label: string; icon: typeof Link2 }> = [
  { type: "website", label: "Website URL", icon: Link2 },
  { type: "whatsapp", label: "WhatsApp", icon: MessageCircle },
  { type: "phone", label: "Phone Call", icon: Phone },
  { type: "sms", label: "SMS", icon: MessageCircle },
  { type: "email", label: "Email", icon: Mail },
  { type: "wifi", label: "Wi-Fi", icon: Wifi },
  { type: "text", label: "Plain Text", icon: Type },
  { type: "location", label: "Location", icon: MapPin },
];

const initialFormData: QrFormData = {
  websiteUrl: "",
  whatsappPhone: "",
  whatsappMessage: "",
  phoneNumber: "",
  smsPhone: "",
  smsMessage: "",
  emailAddress: "",
  emailSubject: "",
  emailBody: "",
  wifiSsid: "",
  wifiPassword: "",
  wifiSecurity: "WPA",
  plainText: "",
  latitude: "",
  longitude: "",
};

function normalizeUrl(value: string) {
  const trimmed = value.trim();

  if (!trimmed) {
    return "";
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  return `https://${trimmed}`;
}

function cleanPhoneNumber(value: string) {
  return value.replace(/[+\s()-]/g, "").trim();
}

function escapeWifiValue(value: string) {
  return value.replace(/([\\;,":])/g, "\\$1");
}

export function buildQrValue(type: QrType, formData: QrFormData) {
  switch (type) {
    case "website":
      return normalizeUrl(formData.websiteUrl);
    case "whatsapp": {
      const phone = cleanPhoneNumber(formData.whatsappPhone);
      const message = formData.whatsappMessage.trim();
      return phone ? `https://wa.me/${phone}${message ? `?text=${encodeURIComponent(message)}` : ""}` : "";
    }
    case "phone":
      return formData.phoneNumber.trim() ? `tel:${formData.phoneNumber.trim()}` : "";
    case "sms": {
      const phone = formData.smsPhone.trim();
      const message = formData.smsMessage.trim();
      return phone ? `sms:${phone}${message ? `?body=${encodeURIComponent(message)}` : ""}` : "";
    }
    case "email": {
      const email = formData.emailAddress.trim();
      const params = new URLSearchParams();

      if (formData.emailSubject.trim()) {
        params.set("subject", formData.emailSubject.trim());
      }

      if (formData.emailBody.trim()) {
        params.set("body", formData.emailBody.trim());
      }

      return email ? `mailto:${email}${params.toString() ? `?${params.toString()}` : ""}` : "";
    }
    case "wifi":
      return formData.wifiSsid.trim()
        ? `WIFI:T:${formData.wifiSecurity};S:${escapeWifiValue(formData.wifiSsid.trim())};P:${escapeWifiValue(
            formData.wifiPassword,
          )};;`
        : "";
    case "text":
      return formData.plainText.trim();
    case "location":
      return formData.latitude.trim() && formData.longitude.trim()
        ? `geo:${formData.latitude.trim()},${formData.longitude.trim()}`
        : "";
    default:
      return "";
  }
}

function isQrValueValid(type: QrType, formData: QrFormData, qrValue: string) {
  if (!qrValue.trim()) {
    return false;
  }

  if (type === "email") {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.emailAddress.trim());
  }

  if (type === "location") {
    return Number.isFinite(Number(formData.latitude)) && Number.isFinite(Number(formData.longitude));
  }

  return true;
}

export function QrGenerator() {
  const [qrType, setQrType] = useState<QrType>("website");
  const [formData, setFormData] = useState<QrFormData>(initialFormData);
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const [isDownloading, setIsDownloading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const qrExportRef = useRef<HTMLDivElement>(null);

  const qrValue = useMemo(() => buildQrValue(qrType, formData), [qrType, formData]);
  const hasValidQrValue = useMemo(() => isQrValueValid(qrType, formData, qrValue), [qrType, formData, qrValue]);

  function updateField<Key extends keyof QrFormData>(field: Key, value: QrFormData[Key]) {
    setFormData((current) => ({ ...current, [field]: value }));
    setError("");
  }

  function handleTypeChange(nextType: QrType) {
    setQrType(nextType);
    setError("");
  }

  function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (!acceptedImageTypes.includes(file.type)) {
      setError("Please upload a PNG, JPG, JPEG, or WEBP image.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setLogoDataUrl(String(reader.result));
      setFileName(file.name);
      setError("");
    };
    reader.onerror = () => {
      setError("The image could not be read. Please try another file.");
    };
    reader.readAsDataURL(file);
  }

  function handleRemoveLogo() {
    setLogoDataUrl(null);
    setFileName("");
    setError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function handleDownload() {
    if (!qrExportRef.current || !hasValidQrValue) {
      setError("Add the required details to generate your QR code first.");
      return;
    }

    try {
      setIsDownloading(true);
      const dataUrl = await toPng(qrExportRef.current, {
        cacheBust: true,
        pixelRatio: 3,
        backgroundColor: "#ffffff",
      });
      const link = document.createElement("a");
      link.download = "branded-qr-code.png";
      link.href = dataUrl;
      link.click();
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <div className="mx-auto w-full rounded-[2rem] border border-white/80 bg-white/75 p-4 shadow-premium backdrop-blur sm:p-6 lg:p-8">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(340px,1fr)] lg:items-center">
        <div className="space-y-6">
          <div>
            <span className="mb-3 block text-sm font-medium text-gray-800">QR type</span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {qrTypes.map(({ type, label, icon: Icon }) => {
                const isSelected = qrType === type;

                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => handleTypeChange(type)}
                    className={`flex min-h-[72px] flex-col items-center justify-center gap-2 rounded-2xl border px-3 py-3 text-center text-xs font-semibold transition ${
                      isSelected
                        ? "border-gray-950 bg-gray-950 text-white shadow-soft"
                        : "border-stone-200 bg-white text-stone-600 hover:-translate-y-0.5 hover:border-stone-300 hover:text-gray-950"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {qrType === "website" ? (
            <TextField
              id="website-url"
              label="Website URL"
              value={formData.websiteUrl}
              onChange={(value) => updateField("websiteUrl", value)}
              placeholder="example.com"
              icon={Link2}
              helpText="Links without https:// are normalized automatically."
            />
          ) : null}

          {qrType === "whatsapp" ? (
            <div className="space-y-4">
              <TextField
                id="whatsapp-phone"
                label="Phone number"
                value={formData.whatsappPhone}
                onChange={(value) => updateField("whatsappPhone", value)}
                placeholder="201035624486"
                icon={MessageCircle}
              />
              <TextAreaField
                id="whatsapp-message"
                label="Optional message"
                value={formData.whatsappMessage}
                onChange={(value) => updateField("whatsappMessage", value)}
                placeholder="Hello, I would like to know more."
              />
            </div>
          ) : null}

          {qrType === "phone" ? (
            <TextField
              id="phone-number"
              label="Phone number"
              value={formData.phoneNumber}
              onChange={(value) => updateField("phoneNumber", value)}
              placeholder="+20 103 562 4486"
              icon={Phone}
            />
          ) : null}

          {qrType === "sms" ? (
            <div className="space-y-4">
              <TextField
                id="sms-phone"
                label="Phone number"
                value={formData.smsPhone}
                onChange={(value) => updateField("smsPhone", value)}
                placeholder="+20 103 562 4486"
                icon={MessageCircle}
              />
              <TextAreaField
                id="sms-message"
                label="Optional message"
                value={formData.smsMessage}
                onChange={(value) => updateField("smsMessage", value)}
                placeholder="Write the SMS body."
              />
            </div>
          ) : null}

          {qrType === "email" ? (
            <div className="space-y-4">
              <TextField
                id="email-address"
                label="Email address"
                value={formData.emailAddress}
                onChange={(value) => updateField("emailAddress", value)}
                placeholder="hello@example.com"
                icon={Mail}
              />
              <TextField
                id="email-subject"
                label="Optional subject"
                value={formData.emailSubject}
                onChange={(value) => updateField("emailSubject", value)}
                placeholder="Project inquiry"
                icon={Mail}
              />
              <TextAreaField
                id="email-body"
                label="Optional body"
                value={formData.emailBody}
                onChange={(value) => updateField("emailBody", value)}
                placeholder="Write the email body."
              />
            </div>
          ) : null}

          {qrType === "wifi" ? (
            <div className="space-y-4">
              <TextField
                id="wifi-ssid"
                label="Network name"
                value={formData.wifiSsid}
                onChange={(value) => updateField("wifiSsid", value)}
                placeholder="Cafe WiFi"
                icon={Wifi}
              />
              <TextField
                id="wifi-password"
                label="Password"
                value={formData.wifiPassword}
                onChange={(value) => updateField("wifiPassword", value)}
                placeholder="Network password"
                icon={Wifi}
              />
              <div>
                <label htmlFor="wifi-security" className="mb-2 block text-sm font-medium text-gray-800">
                  Security type
                </label>
                <select
                  id="wifi-security"
                  value={formData.wifiSecurity}
                  onChange={(event) => updateField("wifiSecurity", event.target.value as SecurityType)}
                  className="h-12 w-full rounded-2xl border border-stone-200 bg-white px-4 text-base text-gray-950 shadow-sm outline-none transition focus:border-gray-900 focus:ring-4 focus:ring-gray-900/5"
                >
                  <option value="WPA">WPA</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">nopass</option>
                </select>
              </div>
            </div>
          ) : null}

          {qrType === "text" ? (
            <TextAreaField
              id="plain-text"
              label="Plain text"
              value={formData.plainText}
              onChange={(value) => updateField("plainText", value)}
              placeholder="Write anything you want to encode."
            />
          ) : null}

          {qrType === "location" ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                id="latitude"
                label="Latitude"
                value={formData.latitude}
                onChange={(value) => updateField("latitude", value)}
                placeholder="30.0444"
                icon={MapPin}
              />
              <TextField
                id="longitude"
                label="Longitude"
                value={formData.longitude}
                onChange={(value) => updateField("longitude", value)}
                placeholder="31.2357"
                icon={MapPin}
              />
            </div>
          ) : null}

          <div>
            <span className="mb-2 block text-sm font-medium text-gray-800">Brand logo</span>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <label className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gray-950 px-5 text-sm font-semibold text-white shadow-soft transition hover:-translate-y-0.5 hover:bg-gray-800">
                <UploadCloud className="h-4 w-4" />
                Upload image
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                  onChange={handleImageUpload}
                  className="sr-only"
                />
              </label>

              <div className="flex min-h-12 flex-1 items-center gap-3 rounded-2xl border border-stone-200 bg-stone-50 px-3 py-2">
                <div className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-xl bg-white shadow-sm">
                  {logoDataUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={logoDataUrl} alt="" className="h-full w-full object-contain p-1" />
                  ) : (
                    <ImagePlus className="h-4 w-4 text-stone-400" />
                  )}
                </div>
                <p className="min-w-0 truncate text-sm text-stone-600">
                  {fileName || "PNG, JPG, JPEG, or WEBP"}
                </p>
                {logoDataUrl ? (
                  <button
                    type="button"
                    onClick={handleRemoveLogo}
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-stone-500 transition hover:bg-white hover:text-gray-950 focus:outline-none focus:ring-4 focus:ring-gray-900/10"
                    aria-label="Remove uploaded logo"
                    title="Remove logo"
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : null}
              </div>
            </div>
            {error ? <p className="mt-2 text-sm text-red-600">{error}</p> : null}
          </div>

          <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4">
            <div className="flex items-start gap-3">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white shadow-sm">
                <Sparkles className="h-4 w-4 text-amber-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">Print-ready export</p>
                <p className="mt-1 text-sm leading-6 text-stone-600">
                  The PNG export captures only the QR code block with a crisp centered logo badge.
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDownload}
            disabled={!hasValidQrValue || isDownloading}
            className="inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-gray-950 px-6 py-4 text-sm font-semibold text-white shadow-soft transition hover:-translate-y-0.5 hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-500 disabled:shadow-none disabled:hover:translate-y-0"
          >
            <Download className="h-4 w-4" />
            {isDownloading ? "Preparing PNG..." : "Download QR Code"}
          </button>
        </div>

        <div className="flex justify-center">
          <div className="grid min-h-[348px] w-full max-w-[380px] place-items-center rounded-3xl border border-stone-200 bg-white p-5 shadow-soft sm:p-7">
            {hasValidQrValue ? (
              <div ref={qrExportRef} className="relative rounded-[1.35rem] bg-white p-4 shadow-sm">
                <QRCodeSVG
                  value={qrValue}
                  size={280}
                  level="H"
                  includeMargin
                  bgColor="#ffffff"
                  fgColor="#111827"
                  imageSettings={
                    logoDataUrl
                      ? {
                          src: logoDataUrl,
                          width: 56,
                          height: 56,
                          excavate: true,
                          opacity: 1,
                        }
                      : undefined
                  }
                  className="h-auto max-w-full"
                />
                {logoDataUrl ? (
                  <div className="pointer-events-none absolute left-1/2 top-1/2 grid h-[72px] w-[72px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-2xl border border-stone-100 bg-white p-2 shadow-[0_8px_24px_rgba(17,24,39,0.12)]">
                    {/* The QR embeds the image for excavation; this badge gives it the polished brand treatment. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={logoDataUrl} alt="" className="h-full w-full object-contain" />
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="flex min-h-[280px] w-full flex-col items-center justify-center rounded-[1.35rem] border border-dashed border-stone-300 bg-white px-6 text-center">
                <div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-stone-100">
                  <Link2 className="h-6 w-6 text-stone-400" />
                </div>
                <p className="max-w-[220px] text-sm font-medium leading-6 text-stone-600">
                  Add the required details to generate your QR code
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function TextField({
  id,
  label,
  value,
  onChange,
  placeholder,
  icon: Icon,
  helpText,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  icon: typeof Link2;
  helpText?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-gray-800">
        {label}
      </label>
      <div className="group flex items-center gap-3 rounded-2xl border border-stone-200 bg-white px-4 py-3 shadow-sm transition focus-within:border-gray-900 focus-within:ring-4 focus-within:ring-gray-900/5">
        <Icon className="h-5 w-5 shrink-0 text-stone-400 transition group-focus-within:text-gray-900" />
        <input
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="min-w-0 flex-1 border-0 bg-transparent text-base text-gray-950 outline-none placeholder:text-stone-400"
        />
      </div>
      {helpText ? <p className="mt-2 text-sm text-stone-500">{helpText}</p> : null}
    </div>
  );
}

function TextAreaField({
  id,
  label,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-gray-800">
        {label}
      </label>
      <textarea
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={4}
        className="w-full resize-none rounded-2xl border border-stone-200 bg-white px-4 py-3 text-base text-gray-950 shadow-sm outline-none transition placeholder:text-stone-400 focus:border-gray-900 focus:ring-4 focus:ring-gray-900/5"
      />
    </div>
  );
}
