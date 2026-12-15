'use client';

import React from 'react';
import { ChatActivity, FlagsActivity, MoodActivity, StormActivity, type ActivityCommonProps } from './ActivitiesPart1';
import {
  CrownActivity,
  CycleActivity,
  GlowKitActivity,
  KitActivity,
  MythJarActivity,
  PassportActivity,
  PhishActivity,
  ShieldActivity,
} from './ActivitiesPart2';
import {
  CircleActivity,
  CookerActivity,
  CourtActivity,
  DecoderActivity,
  DiaryActivity,
  LetterActivity,
  MirrorActivity,
  RecapActivity,
} from './ActivitiesPart3';
import type { ActivityId } from '../types';

export function ActivityRouter({
  activityId,
  readerName,
  ...props
}: ActivityCommonProps & { activityId: ActivityId; readerName?: string }) {
  switch (activityId) {
    case 'storm': return <StormActivity {...props} />;
    case 'mood': return <MoodActivity {...props} />;
    case 'flags': return <FlagsActivity {...props} />;
    case 'chat': return <ChatActivity {...props} />;
    case 'shield': return <ShieldActivity {...props} />;
    case 'phish': return <PhishActivity {...props} />;
    case 'passport': return <PassportActivity {...props} />;
    case 'glowkit': return <GlowKitActivity {...props} />;
    case 'cycle': return <CycleActivity {...props} />;
    case 'crown': return <CrownActivity {...props} />;
    case 'kit': return <KitActivity {...props} />;
    case 'mythjar': return <MythJarActivity {...props} />;
    case 'decoder': return <DecoderActivity {...props} />;
    case 'diary': return <DiaryActivity {...props} />;
    case 'cooker': return <CookerActivity {...props} />;
    case 'mirror': return <MirrorActivity {...props} />;
    case 'circle': return <CircleActivity {...props} />;
    case 'court': return <CourtActivity {...props} />;
    case 'letter': return <LetterActivity {...props} />;
    case 'recap': return <RecapActivity {...props} readerName={readerName} />;
    default: return null;
  }
}
