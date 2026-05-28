/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Incident, FirstResponder, FirstAidGuide } from './types';

export const INITIAL_INCIDENTS: Incident[] = [
  {
    id: 'inc-1',
    type: 'cardiac',
    title: 'Suspected Cardiac Arrest',
    description: 'Male, 54, collapsed suddenly. Bystander performing compressions.',
    locationName: 'Central Park West Walkway (near Fountain)',
    distance: 180, // meters
    timeElapsed: '1m ago',
    severity: 'critical',
    status: 'dispatching',
    respondersAssigned: 2,
  },
  {
    id: 'inc-2',
    type: 'medical',
    title: 'Severe Anaphylactic Shock',
    description: 'Female, 19, bee sting allergy. Difficulty breathing, no EpiPen present.',
    locationName: 'Bean & Leaf Café, Street level',
    distance: 420,
    timeElapsed: '4m ago',
    severity: 'critical',
    status: 'active',
    respondersAssigned: 1,
  },
  {
    id: 'inc-3',
    type: 'hazard',
    title: 'Road Block & Minor Fire',
    description: 'Electric bike battery combustion on bike lane. Smoke obstructing view.',
    locationName: 'Intersection of 5th Ave and 22nd St',
    distance: 850,
    timeElapsed: '12m ago',
    severity: 'moderate',
    status: 'reported',
    respondersAssigned: 0,
  },
];

export const INITIAL_RESPONDERS: FirstResponder[] = [
  {
    id: 'resp-1',
    name: 'Marcus Vance',
    certification: 'EMT',
    distance: '110m',
    status: 'available',
    rating: 4.9,
    contactNumber: '+1 (555) 902-1241',
  },
  {
    id: 'resp-2',
    name: 'Sarah Jenkins, MD',
    certification: 'MD',
    distance: '240m',
    status: 'available',
    rating: 5.0,
    contactNumber: '+1 (555) 301-4492',
  },
  {
    id: 'resp-3',
    name: 'Darnell Brody',
    certification: 'First Responder',
    distance: '350m',
    status: 'responding',
    rating: 4.8,
    contactNumber: '+1 (555) 881-2290',
  },
  {
    id: 'resp-4',
    name: 'Elena Rostova',
    certification: 'Paramedic',
    distance: '720m',
    status: 'offline',
    rating: 4.9,
    contactNumber: '+1 (555) 431-1029',
  },
];

export const FIRST_AID_GUIDES: FirstAidGuide[] = [
  {
    id: 'guide-cpr',
    title: 'Adult CPR Guidance',
    iconName: 'HeartHandshake',
    shortDesc: 'Cardiopulmonary Resuscitation for adults when breathing or heartbeat has stopped.',
    steps: [
      'Confirm scene safety. Tap the victims shoulder and ask loudly, "Are you okay?"',
      'Shout for local help. Dial 911 (or click the Pulse Distress SOS button) and locate an AED.',
      'Check for breathing for no more than 10 seconds. If not breathing or gasping, begin CPR.',
      'Place hands in the center of the chest. Push hard and fast: 100 to 120 compressions per minute at a depth of 2 inches.',
      'Deliver 30 compressions, then give 2 breath cycles. Repeat compressions and breaths continuously.',
    ],
    tips: [
      'Maintain correct posture with elbows locked, pushing straight down with body weight.',
      'Allow full chest recoil between compressions; do not lean on the chest.',
      'Use the Pulse CPR Metronome (110 BPM) in the manual window to timed compression rates exactly.',
    ],
  },
  {
    id: 'guide-choking',
    title: 'Conscious Choking (Heimlich)',
    iconName: 'ShieldAlert',
    shortDesc: 'Abdominal thrusts for an adult or child who is choking on an object and cannot breathe.',
    steps: [
      'Ask the person, "Are you choking?" If they can speak, cough, or breathe, encourage coughing.',
      'Stand behind the victim. Wrap your arms around their waist. Bend the person forward slightly.',
      'Make a fist with one hand. Place the thumb side of your fist slightly above the navel, well below the breastbone.',
      'Grasp your fist with your other hand. Press into their abdomen with quick, upward thrusts.',
      'Perform sets of 5 back blows between shoulder blades if fist thrusts alone do not dislodge.',
    ],
    tips: [
      'If the person loses consciousness, lower them gently to the ground, call emergency services, and look for the blockage before starting CPR.',
      'Never perform abdominal thrusts on pregnant women or infants under 1 year (use chest thrusts/back slaps instead).',
    ],
  },
  {
    id: 'guide-severe-bleeding',
    title: 'Severe Bleeding & Shock',
    iconName: 'LifeBuoy',
    shortDesc: 'Immediate control of major arterial bleeding using direct pressure, packing, or tourniquet.',
    steps: [
      'Wear protective gloves if available. Expose the wound by cutting away clothing.',
      'Apply firm, continuous direct pressure to the wound with sterile gauze or clean cloth.',
      'If bleeding continues and direct pressure fails on limbs, apply a tourniquet 2-3 inches above the wound (never over a joint).',
      'Tighten the tourniquet until the bleeding stops and secure it. Write the application time clearly on the strap.',
      'Keep the victim warm and lying flat on their back to protect against shock.',
    ],
    tips: [
      'Do not pack wounds near the chest or abdomen; hold secure direct pressure instead.',
      'An emergency tourniquet should remain in place until hospital staff takes over.',
    ],
  },
];
