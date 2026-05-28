/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Incident {
  id: string;
  type: 'medical' | 'fire' | 'cardiac' | 'hazard' | 'other';
  title: string;
  description: string;
  locationName: string;
  distance: number; // in meters or km
  timeElapsed: string; // e.g., "2m ago"
  severity: 'critical' | 'moderate' | 'low';
  status: 'reported' | 'dispatching' | 'active' | 'resolved';
  respondersAssigned: number;
}

export interface FirstResponder {
  id: string;
  name: string;
  certification: 'EMT' | 'Paramedic' | 'First Responder' | 'MD' | 'Rescue-Certified';
  distance: string; // e.g. "120m"
  status: 'available' | 'offline' | 'responding' | 'arrived';
  rating: number;
  contactNumber: string;
}

export interface FirstAidGuide {
  id: string;
  title: string;
  iconName: string;
  shortDesc: string;
  steps: string[];
  tips: string[];
}
