import { redirect } from 'next/navigation';

export default function LegacyVerifyCertificateCodeRedirect() {
  redirect('/verify/certificate');
}
