/**
 * useJobDraft Hook
 * Manages job draft autosave and loading
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { JobDraft } from '../types/job';

const DRAFT_STORAGE_KEY = 'job_draft';
const AUTOSAVE_INTERVAL = 10000; // 10 seconds

export const useJobDraft = (draftId?: string) => {
  const [draft, setDraft] = useState<Partial<JobDraft>>({
    title: '',
    category: '',
    location: '',
    isRemote: false,
    type: 'full-time',
    description: '',
    compensation: '',
    startDate: '',
    endDate: '',
    attachments: [],
  });

  const [isDraftLoaded, setIsDraftLoaded] = useState(false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const autosaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const draftRef = useRef<Partial<JobDraft>>({
    title: '',
    category: '',
    location: '',
    isRemote: false,
    type: 'full-time',
    description: '',
    compensation: '',
    startDate: '',
    endDate: '',
    attachments: [],
  });

  // Load draft on mount
  useEffect(() => {
    const loadDraft = async () => {
      try {
        const stored = await AsyncStorage.getItem(DRAFT_STORAGE_KEY);
        if (stored) {
          const parsedDraft = JSON.parse(stored);
          setDraft(parsedDraft);
          draftRef.current = parsedDraft;
          setLastSaved(parsedDraft.lastSaved || null);
        }
        setIsDraftLoaded(true);
      } catch (error) {
        console.error('Error loading draft:', error);
        setIsDraftLoaded(true);
      }
    };

    loadDraft();
  }, []);

  // Update ref when draft changes - this doesn't trigger re-renders
  useEffect(() => {
    draftRef.current = draft;
  }, [draft]);

  // Create a stable draft key for tracking changes (without lastSaved and attachments array reference)
  const draftKey = `${draft.title}|${draft.category}|${draft.location}|${draft.isRemote}|${draft.type}|${draft.description}|${draft.compensation}|${draft.startDate}|${draft.endDate}|${draft.attachments?.length || 0}`;

  // Autosave effect - only depends on isDraftLoaded and draftKey to prevent infinite loops
  // Uses ref for draft value to avoid dependency issues
  useEffect(() => {
    // Only autosave if draft is loaded
    if (!isDraftLoaded) return;

    // Clear existing timer
    if (autosaveTimerRef.current) {
      clearTimeout(autosaveTimerRef.current);
    }

    // Set new timer - debounced autosave
    autosaveTimerRef.current = setTimeout(async () => {
      try {
        // Get current draft from ref (always latest value)
        const currentDraft = draftRef.current;
        const draftToSave = {
          ...currentDraft,
          lastSaved: new Date().toISOString(),
        };
        await AsyncStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draftToSave));
        setLastSaved(draftToSave.lastSaved);
      } catch (error) {
        console.error('Error autosaving draft:', error);
      }
    }, AUTOSAVE_INTERVAL);

    return () => {
      if (autosaveTimerRef.current) {
        clearTimeout(autosaveTimerRef.current);
      }
    };
  }, [isDraftLoaded, draftKey]);

  const updateDraft = useCallback((updates: Partial<JobDraft>) => {
    setDraft((prev) => ({ ...prev, ...updates }));
  }, []);

  const clearDraft = useCallback(async () => {
    try {
      await AsyncStorage.removeItem(DRAFT_STORAGE_KEY);
      const emptyDraft = {
        title: '',
        category: '',
        location: '',
        isRemote: false,
        type: 'full-time' as const,
        description: '',
        compensation: '',
        startDate: '',
        endDate: '',
        attachments: [],
      };
      setDraft(emptyDraft);
      draftRef.current = emptyDraft;
      setLastSaved(null);
    } catch (error) {
      console.error('Error clearing draft:', error);
    }
  }, []);

  const saveDraft = useCallback(async () => {
    try {
      const draftToSave = {
        ...draft,
        lastSaved: new Date().toISOString(),
      };
      await AsyncStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draftToSave));
      setLastSaved(draftToSave.lastSaved);
      return true;
    } catch (error) {
      console.error('Error saving draft:', error);
      return false;
    }
  }, [draft]);

  return {
    draft,
    updateDraft,
    clearDraft,
    saveDraft,
    lastSaved,
    isDraftLoaded,
  };
};
