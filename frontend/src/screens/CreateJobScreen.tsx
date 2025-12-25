/**
 * Post Job Screen
 * Matches design exactly - Screen 14
 */

import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { AppText } from '../components/AppText';
import { AppButton } from '../components/AppButton';
import { theme } from '../theme/theme';
import {
  X,
  Eye,
  MapPin,
  Calendar,
  Mail,
  CheckCircle,
  ArrowLeft,
  ArrowRight,
  Save,
  Info,
} from 'lucide-react-native';

export const CreateJobScreen = () => {
  const navigation = useNavigation<any>();
  const [currentStep, setCurrentStep] = useState(1);
  const [jobTitle, setJobTitle] = useState('');
  const [category, setCategory] = useState('');
  const [jobType, setJobType] = useState('Full-time');
  const [location, setLocation] = useState('');
  const [pincode, setPincode] = useState('');
  const [experience, setExperience] = useState('');
  const [minSalary, setMinSalary] = useState('');
  const [maxSalary, setMaxSalary] = useState('');
  const [salaryPeriod, setSalaryPeriod] = useState('Per Month');
  const [workingHours, setWorkingHours] = useState('');
  const [description, setDescription] = useState('');
  const [requirements, setRequirements] = useState('');
  const [deadline, setDeadline] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [benefits, setBenefits] = useState<string[]>([]);
  const [visibility, setVisibility] = useState('Public');
  const [termsAgreed, setTermsAgreed] = useState(false);

  const categories = [
    'Carpenter',
    'Electrician',
    'Plumber',
    'Painter',
    'Designer',
    'Chef',
    'Gardener',
    'Mechanic',
    'Cleaner',
    'Driver',
  ];

  const experienceLevels = [
    'Fresher (No experience)',
    '1-2 years',
    '3-5 years',
    '5+ years',
  ];

  const suggestedSkills = ['Woodworking', 'Power Tools', 'Measurements', 'Blueprint Reading'];

  const benefitOptions = [
    'Health Insurance',
    'Paid Leave',
    'Performance Bonus',
    'Food Provided',
    'Transportation',
    'Accommodation',
  ];

  const handleNext = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handlePublish = () => {
    Alert.alert(
      'Job Posted Successfully!',
      'Your job posting is now live and visible to qualified candidates. You\'ll receive applications via email.',
      [
        { text: 'Post Another Job', onPress: () => setCurrentStep(1) },
        { text: 'View Job Post', onPress: () => navigation.goBack() },
      ]
    );
  };

  const toggleBenefit = (benefit: string) => {
    setBenefits((prev) =>
      prev.includes(benefit)
        ? prev.filter((b) => b !== benefit)
        : [...prev, benefit]
    );
  };

  const progressPercentage = (currentStep / 3) * 100;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <X size={24} color={theme.colors.primaryDark} />
        </TouchableOpacity>
        <AppText style={styles.headerTitle}>Post a Job</AppText>
        <TouchableOpacity>
          <AppText style={styles.previewText}>Preview</AppText>
        </TouchableOpacity>
      </View>

      {/* Progress Indicator */}
      <View style={styles.progressContainer}>
        <View style={styles.progressHeader}>
          <AppText style={styles.progressStep}>Step {currentStep} of 3</AppText>
          <AppText style={styles.progressLabel}>
            {currentStep === 1 && 'Basic Details'}
            {currentStep === 2 && 'Job Details'}
            {currentStep === 3 && 'Final Details'}
          </AppText>
        </View>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progressPercentage}%` }]} />
        </View>
      </View>

      {/* Info Banner */}
      <View style={styles.infoBanner}>
        <Info size={20} color={theme.colors.secondary} />
        <View style={styles.infoContent}>
          <AppText style={styles.infoTitle}>Free Job Posting</AppText>
          <AppText style={styles.infoText}>
            Your first 50 job postings are completely free. Post quality jobs to attract the best talent.
          </AppText>
        </View>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Step 1: Basic Details */}
        {currentStep === 1 && (
          <View style={styles.stepContent}>
            <View style={styles.formCard}>
              <AppText style={styles.label}>
                Job Title <AppText style={styles.required}>*</AppText>
              </AppText>
              <TextInput
                style={styles.input}
                placeholder="e.g., Senior Carpenter for Furniture Work"
                placeholderTextColor="#9CA3AF"
                value={jobTitle}
                onChangeText={setJobTitle}
                maxLength={100}
              />
              <View style={styles.inputFooter}>
                <AppText style={styles.inputHint}>Be specific and clear</AppText>
                <AppText style={styles.inputCount}>{jobTitle.length}/100</AppText>
              </View>
            </View>

            <View style={styles.formCard}>
              <AppText style={styles.label}>
                Category <AppText style={styles.required}>*</AppText>
              </AppText>
              <View style={styles.selectContainer}>
                <TextInput
                  style={styles.selectInput}
                  placeholder="Select category"
                  placeholderTextColor="#9CA3AF"
                  value={category}
                  editable={false}
                />
                <View style={styles.selectIcon}>
                  <AppText>▼</AppText>
                </View>
              </View>
            </View>

            <View style={styles.formCard}>
              <AppText style={styles.label}>
                Job Type <AppText style={styles.required}>*</AppText>
              </AppText>
              <View style={styles.jobTypeGrid}>
                {['Full-time', 'Part-time', 'Contract', 'Gig', 'Internship'].map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.jobTypeButton,
                      jobType === type && styles.jobTypeButtonActive,
                      type === 'Internship' && styles.jobTypeButtonFull,
                    ]}
                    onPress={() => setJobType(type)}
                  >
                    {jobType === type && <CheckCircle size={16} color="#FFFFFF" />}
                    <AppText
                      style={[
                        styles.jobTypeText,
                        jobType === type && styles.jobTypeTextActive,
                      ]}
                    >
                      {type}
                    </AppText>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.formCard}>
              <AppText style={styles.label}>
                Location <AppText style={styles.required}>*</AppText>
              </AppText>
              <View style={styles.locationInput}>
                <MapPin size={16} color={theme.colors.primaryDark} />
                <TextInput
                  style={styles.locationTextInput}
                  placeholder="Enter city name"
                  placeholderTextColor="#9CA3AF"
                  value={location}
                  onChangeText={setLocation}
                />
              </View>
              <TextInput
                style={[styles.input, { marginTop: 12 }]}
                placeholder="Enter pincode"
                placeholderTextColor="#9CA3AF"
                value={pincode}
                onChangeText={setPincode}
                maxLength={6}
                keyboardType="numeric"
              />
            </View>

            <View style={styles.formCard}>
              <AppText style={styles.label}>
                Experience Required <AppText style={styles.required}>*</AppText>
              </AppText>
              <View style={styles.selectContainer}>
                <TextInput
                  style={styles.selectInput}
                  placeholder="Select experience level"
                  placeholderTextColor="#9CA3AF"
                  value={experience}
                  editable={false}
                />
                <View style={styles.selectIcon}>
                  <AppText>▼</AppText>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* Step 2: Job Details */}
        {currentStep === 2 && (
          <View style={styles.stepContent}>
            <View style={styles.formCard}>
              <AppText style={styles.label}>
                Salary Range <AppText style={styles.required}>*</AppText>
              </AppText>
              <View style={styles.salaryRow}>
                <View style={styles.salaryInput}>
                  <AppText style={styles.salaryLabel}>Minimum</AppText>
                  <View style={styles.currencyInput}>
                    <AppText style={styles.currencySymbol}>₹</AppText>
                    <TextInput
                      style={styles.currencyTextInput}
                      placeholder="10000"
                      placeholderTextColor="#9CA3AF"
                      value={minSalary}
                      onChangeText={setMinSalary}
                      keyboardType="numeric"
                    />
                  </View>
                </View>
                <View style={styles.salaryInput}>
                  <AppText style={styles.salaryLabel}>Maximum</AppText>
                  <View style={styles.currencyInput}>
                    <AppText style={styles.currencySymbol}>₹</AppText>
                    <TextInput
                      style={styles.currencyTextInput}
                      placeholder="25000"
                      placeholderTextColor="#9CA3AF"
                      value={maxSalary}
                      onChangeText={setMaxSalary}
                      keyboardType="numeric"
                    />
                  </View>
                </View>
              </View>
              <View style={styles.salaryPeriodRow}>
                {['Per Month', 'Per Day', 'Per Year'].map((period) => (
                  <TouchableOpacity
                    key={period}
                    style={[
                      styles.salaryPeriodButton,
                      salaryPeriod === period && styles.salaryPeriodButtonActive,
                    ]}
                    onPress={() => setSalaryPeriod(period)}
                  >
                    <AppText
                      style={[
                        styles.salaryPeriodText,
                        salaryPeriod === period && styles.salaryPeriodTextActive,
                      ]}
                    >
                      {period}
                    </AppText>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.formCard}>
              <AppText style={styles.label}>Working Hours</AppText>
              <TextInput
                style={styles.input}
                placeholder="e.g., 9 AM - 6 PM or Flexible"
                placeholderTextColor="#9CA3AF"
                value={workingHours}
                onChangeText={setWorkingHours}
              />
            </View>

            <View style={styles.formCard}>
              <AppText style={styles.label}>
                Job Description <AppText style={styles.required}>*</AppText>
              </AppText>
              <TextInput
                style={styles.textArea}
                placeholder="Describe the job responsibilities, daily tasks, and what you're looking for..."
                placeholderTextColor="#9CA3AF"
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={6}
                textAlignVertical="top"
              />
              <View style={styles.inputFooter}>
                <AppText style={styles.inputHint}>Minimum 100 characters</AppText>
                <AppText style={styles.inputCount}>{description.length}/1000</AppText>
              </View>
            </View>

            <View style={styles.formCard}>
              <AppText style={styles.label}>
                Requirements & Skills <AppText style={styles.required}>*</AppText>
              </AppText>
              <TextInput
                style={styles.textArea}
                placeholder="List required skills, qualifications, certifications, or tools knowledge..."
                placeholderTextColor="#9CA3AF"
                value={requirements}
                onChangeText={setRequirements}
                multiline
                numberOfLines={5}
                textAlignVertical="top"
              />
              <View style={styles.suggestedSkills}>
                <AppText style={styles.suggestedSkillsTitle}>Suggested Skills:</AppText>
                <View style={styles.skillsList}>
                  {suggestedSkills.map((skill) => (
                    <TouchableOpacity key={skill} style={styles.skillChip}>
                      <AppText style={styles.skillChipText}>+ {skill}</AppText>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>
          </View>
        )}

        {/* Step 3: Additional Details */}
        {currentStep === 3 && (
          <View style={styles.stepContent}>
            <View style={styles.formCard}>
              <AppText style={styles.label}>
                Application Deadline <AppText style={styles.required}>*</AppText>
              </AppText>
              <View style={styles.dateInput}>
                <Calendar size={16} color="#9CA3AF" />
                <TextInput
                  style={styles.dateTextInput}
                  placeholder="Select date"
                  placeholderTextColor="#9CA3AF"
                  value={deadline}
                  onChangeText={setDeadline}
                />
              </View>
              <AppText style={styles.inputHint}>Last date for candidates to apply</AppText>
            </View>

            <View style={styles.formCard}>
              <AppText style={styles.label}>
                Contact Email <AppText style={styles.required}>*</AppText>
              </AppText>
              <View style={styles.emailInput}>
                <Mail size={16} color={theme.colors.primaryDark} />
                <TextInput
                  style={styles.emailTextInput}
                  placeholder="applications@company.com"
                  placeholderTextColor="#9CA3AF"
                  value={contactEmail}
                  onChangeText={setContactEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
              <AppText style={styles.inputHint}>Applications will be sent to this email</AppText>
            </View>

            <View style={styles.formCard}>
              <AppText style={styles.label}>Additional Benefits (Optional)</AppText>
              <View style={styles.benefitsList}>
                {benefitOptions.map((benefit) => (
                  <TouchableOpacity
                    key={benefit}
                    style={styles.benefitItem}
                    onPress={() => toggleBenefit(benefit)}
                  >
                    <View style={styles.checkbox}>
                      {benefits.includes(benefit) && (
                        <CheckCircle size={20} color={theme.colors.secondary} fill={theme.colors.secondary} />
                      )}
                      {!benefits.includes(benefit) && (
                        <View style={styles.checkboxEmpty} />
                      )}
                    </View>
                    <AppText style={styles.benefitText}>{benefit}</AppText>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.formCard}>
              <AppText style={styles.label}>Job Visibility</AppText>
              <View style={styles.visibilityOptions}>
                <TouchableOpacity
                  style={styles.visibilityOption}
                  onPress={() => setVisibility('Public')}
                >
                  <View style={styles.radio}>
                    {visibility === 'Public' && <View style={styles.radioSelected} />}
                  </View>
                  <View>
                    <AppText style={styles.visibilityTitle}>Public</AppText>
                    <AppText style={styles.visibilitySubtitle}>
                      Visible to all users on the platform
                    </AppText>
                  </View>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.visibilityOption}
                  onPress={() => setVisibility('Invite Only')}
                >
                  <View style={styles.radio}>
                    {visibility === 'Invite Only' && <View style={styles.radioSelected} />}
                  </View>
                  <View>
                    <AppText style={styles.visibilityTitle}>Invite Only</AppText>
                    <AppText style={styles.visibilitySubtitle}>
                      Only invited candidates can see and apply
                    </AppText>
                  </View>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.formCard}>
              <TouchableOpacity
                style={styles.termsCheckbox}
                onPress={() => setTermsAgreed(!termsAgreed)}
              >
                <View style={styles.checkbox}>
                  {termsAgreed && (
                    <CheckCircle size={20} color={theme.colors.secondary} fill={theme.colors.secondary} />
                  )}
                  {!termsAgreed && <View style={styles.checkboxEmpty} />}
                </View>
                <AppText style={styles.termsText}>
                  I agree to the <AppText style={styles.termsLink}>Terms of Service</AppText> and
                  confirm that this job posting complies with all applicable laws and regulations.
                </AppText>
              </TouchableOpacity>
            </View>

            <View style={styles.previewCard}>
              <Eye size={20} color={theme.colors.primaryDark} />
              <View style={styles.previewContent}>
                <AppText style={styles.previewTitle}>Preview Your Job Post</AppText>
                <AppText style={styles.previewText}>
                  See how your job will appear to candidates before publishing
                </AppText>
                <TouchableOpacity style={styles.previewButton}>
                  <AppText style={styles.previewButtonText}>View Preview</AppText>
                  <ArrowRight size={12} color={theme.colors.primary} />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Bottom Actions */}
      <View style={styles.bottomActions}>
        {currentStep > 1 && (
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <ArrowLeft size={18} color={theme.colors.primary} />
            <AppText style={styles.backButtonText}>Back</AppText>
          </TouchableOpacity>
        )}
        {currentStep < 3 ? (
          <AppButton
            title="Continue"
            variant="primary"
            onPress={handleNext}
            style={styles.nextButton}
          />
        ) : (
          <View style={styles.publishActions}>
            <AppButton
              title="Publish Job"
              variant="primary"
              onPress={handlePublish}
              style={styles.publishButton}
            />
            <TouchableOpacity style={styles.saveDraftButton}>
              <Save size={18} color={theme.colors.primary} />
              <AppText style={styles.saveDraftText}>Save as Draft</AppText>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: theme.colors.panel,
    ...theme.shadows.sm,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  previewText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.secondary,
  },
  progressContainer: {
    backgroundColor: theme.colors.panel,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressStep: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.colors.primary,
  },
  progressLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  progressBar: {
    width: '100%',
    height: 8,
    backgroundColor: theme.colors.background,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: theme.colors.secondary,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginHorizontal: 16,
    marginTop: 16,
    backgroundColor: '#DBEAFE',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.primary,
    marginBottom: 4,
  },
  infoText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  scrollView: {
    flex: 1,
  },
  stepContent: {
    padding: 16,
    paddingBottom: 100,
  },
  formCard: {
    backgroundColor: theme.colors.panel,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    ...theme.shadows.sm,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.primary,
    marginBottom: 8,
  },
  required: {
    color: '#EF4444',
  },
  input: {
    width: '100%',
    height: 48,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 14,
    color: theme.colors.primaryDark,
  },
  inputFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  inputHint: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  inputCount: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  selectContainer: {
    position: 'relative',
  },
  selectInput: {
    width: '100%',
    height: 48,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 14,
    color: theme.colors.primaryDark,
  },
  selectIcon: {
    position: 'absolute',
    right: 16,
    top: 16,
  },
  jobTypeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  jobTypeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 48,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 16,
    gap: 8,
    backgroundColor: theme.colors.panel,
  },
  jobTypeButtonActive: {
    backgroundColor: theme.colors.secondary,
    borderColor: theme.colors.secondary,
  },
  jobTypeButtonFull: {
    width: '100%',
  },
  jobTypeText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.primary,
  },
  jobTypeTextActive: {
    color: '#FFFFFF',
  },
  locationInput: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    height: 48,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 16,
    gap: 12,
  },
  locationTextInput: {
    flex: 1,
    fontSize: 14,
    color: theme.colors.primaryDark,
  },
  salaryRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  salaryInput: {
    flex: 1,
  },
  salaryLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginBottom: 8,
  },
  currencyInput: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 16,
  },
  currencySymbol: {
    fontSize: 14,
    color: theme.colors.primaryDark,
    marginRight: 8,
  },
  currencyTextInput: {
    flex: 1,
    fontSize: 14,
    color: theme.colors.primaryDark,
  },
  salaryPeriodRow: {
    flexDirection: 'row',
    gap: 8,
  },
  salaryPeriodButton: {
    flex: 1,
    height: 40,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.panel,
  },
  salaryPeriodButtonActive: {
    backgroundColor: theme.colors.secondary,
    borderColor: theme.colors.secondary,
  },
  salaryPeriodText: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.colors.primary,
  },
  salaryPeriodTextActive: {
    color: '#FFFFFF',
  },
  textArea: {
    width: '100%',
    minHeight: 120,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    color: theme.colors.primaryDark,
  },
  suggestedSkills: {
    marginTop: 12,
  },
  suggestedSkillsTitle: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.colors.text.secondary,
    marginBottom: 8,
  },
  skillsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  skillChipText: {
    fontSize: 12,
    color: theme.colors.primary,
  },
  dateInput: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    height: 48,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 8,
  },
  dateTextInput: {
    flex: 1,
    fontSize: 14,
    color: theme.colors.primaryDark,
  },
  emailInput: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    height: 48,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 8,
  },
  emailTextInput: {
    flex: 1,
    fontSize: 14,
    color: theme.colors.primaryDark,
  },
  benefitsList: {
    gap: 12,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  checkbox: {
    width: 20,
    height: 20,
  },
  checkboxEmpty: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#D1D5DB',
  },
  benefitText: {
    fontSize: 14,
    color: theme.colors.primary,
  },
  visibilityOptions: {
    gap: 12,
  },
  visibilityOption: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  radioSelected: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: theme.colors.secondary,
  },
  visibilityTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.primary,
    marginBottom: 2,
  },
  visibilitySubtitle: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  termsCheckbox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  termsText: {
    flex: 1,
    fontSize: 14,
    color: theme.colors.primary,
    lineHeight: 20,
  },
  termsLink: {
    color: theme.colors.secondary,
    fontWeight: '500',
  },
  previewCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  previewContent: {
    flex: 1,
  },
  previewTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.primary,
    marginBottom: 4,
  },
  // previewText: {
  //   fontSize: 12,
  //   color: theme.colors.text.secondary,
  //   marginBottom: 12,
  // },
  previewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  previewButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.primary,
  },
  bottomActions: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: theme.colors.panel,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    gap: 12,
    ...theme.shadows.lg,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    paddingHorizontal: 24,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    gap: 8,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.primary,
  },
  nextButton: {
    flex: 1,
  },
  publishActions: {
    flex: 1,
    gap: 12,
  },
  publishButton: {
    width: '100%',
  },
  saveDraftButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 48,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    gap: 8,
  },
  saveDraftText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.primary,
  },
});
