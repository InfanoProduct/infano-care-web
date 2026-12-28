'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { surveyService, type AdminSurveyItem } from '@/services/survey.service';
import { SurveyForm } from '@/features/survey/admin/SurveyForm';

export default function EditSurveyPage() {
  const { id } = useParams<{ id: string }>();
  const [survey, setSurvey] = useState<AdminSurveyItem | null>(null);

  useEffect(() => {
    if (id) {
      surveyService.adminGet(id).then(setSurvey).catch(() => {});
    }
  }, [id]);

  if (!survey) {
    return <div className="p-8 text-center text-slate-500">Loading survey…</div>;
  }

  return <SurveyForm mode="edit" initial={survey} />;
}
