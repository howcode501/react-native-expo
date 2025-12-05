import { postSignupEducation } from "@/axios/services/authService";
import MainButton from "@/components/button";
import SettingSelect, { SettingSelectRef } from "@/components/setting_select";
import SettingToggle from "@/components/setting_toggle";
import TextInput from "@/components/text_input";
import { Colors } from "@/constants/Colors";
import { STORAGE } from "@/constants/keys/storage";
import { useAppDispatch, useAppSelector } from "@/hooks/redux/useRedux";
import { useColorScheme } from "@/hooks/useColorScheme";
import i18n from "@/languages/i18n";
import {
  getFacultiesThunk,
  getProgramsThunk,
} from "@/redux/slices/FacultySlice/asyncthunk";
import {
  selectFaculties,
  selectFacultyLoading,
  selectPrograms,
} from "@/redux/slices/FacultySlice/FacultySlice";
import { saveTokenSecure } from "@/utils/secureStoreUtil";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  View,
} from "react-native";

type Option = { label: string; value: string; id?: number };

const YEARS: Record<string, Option[]> = {
  Bachelor: [
    { label: "1", value: "1" },
    { label: "2", value: "2" },
    { label: "3", value: "3" },
    { label: "4", value: "4" },
  ],
  Master: [
    { label: "1", value: "1" },
    { label: "2", value: "2" },
  ],
};

const getFirstOrEmpty = (options: Option[] | undefined): Option =>
  options && options.length > 0 ? options[0] : { label: "", value: "" };

// Helper function to truncate long text
const truncateText = (text: string, maxLength: number = 30): string => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + "...";
};

export default function Education() {
  const dispatch = useAppDispatch();
  const faculties = useAppSelector(selectFaculties);
  const programs = useAppSelector(selectPrograms);
  const facultyLoading = useAppSelector(selectFacultyLoading);
  const colorScheme = useColorScheme() ?? "dark";
  const { t } = useTranslation();
  const params = useLocalSearchParams();
  const university = JSON.parse(params.university as string);
  const router = useRouter();

  const LEVELS: Option[] = useMemo(
    () => [
      { label: t("education_page.bachelor"), value: "Bachelor" },
      { label: t("education_page.master"), value: "Master" },
    ],
    [t],
  );

  const [selectedLevel, setSelectedLevel] = useState<Option>({
    label: "",
    value: "",
  });
  const [selectedYear, setSelectedYear] = useState<Option>({
    label: "",
    value: "",
  });
  const [selectedFaculty, setSelectedFaculty] = useState<Option>({
    label: "",
    value: "",
  });
  const [selectedSpeciality, setSelectedSpeciality] = useState<Option>({
    label: "",
    value: "",
  });
  const [loading, setLoading] = useState(false);

  const levelSelectRef = useRef<SettingSelectRef>(null);
  const yearSelectRef = useRef<SettingSelectRef>(null);
  const facultySelectRef = useRef<SettingSelectRef>(null);
  const specialitySelectRef = useRef<SettingSelectRef>(null);
  const [prefixId, setPrefixId] = useState<any>(null);
  // Helper to get Option object by value from an array
  const getOptionByValue = (options: Option[], value: string): Option =>
    options.find((opt) => opt.value === value) || { label: "", value: "" };

  // SettingSelect now returns value (string), so we must map it back to Option
  const handleLevelChange = useCallback(
    (levelValue: string) => {
      const level = getOptionByValue(LEVELS, levelValue);
      setSelectedLevel(level);

      // RESET all dependent selections
      setSelectedYear({ label: "", value: "" });
      setSelectedFaculty({ label: "", value: "" });
      setSelectedSpeciality({ label: "", value: "" });

      const years = YEARS[level.value];
      if (!years?.length) {
        levelSelectRef.current?.close();
        return;
      }
      levelSelectRef.current?.close();
      yearSelectRef.current?.open();
    },
    [LEVELS],
  );

  const handleYearChange = useCallback(
    (yearValue: string) => {
      const year = getOptionByValue(
        YEARS[selectedLevel.value] || [],
        yearValue,
      );
      setSelectedYear(year);

      // RESET dependent selections
      setSelectedFaculty({ label: "", value: "" });
      setSelectedSpeciality({ label: "", value: "" });

      yearSelectRef.current?.close();
      facultySelectRef.current?.open();
    },
    [selectedLevel.value],
  );

  const handleFacultyChange = (facultyValue: string, id?: number) => {
    // RESET dependent selection first
    setSelectedSpeciality({ label: "", value: "" });
    
    if (id) {
      dispatch(
        getProgramsThunk({
          id: +id.toString().slice(0, 3),
          lang: i18n.language,
          stage: selectedLevel.value,
          degree: selectedYear.value,
        }),
      )
        .unwrap()
        .then((res) => {
          specialitySelectRef.current?.open();
        });
    }

    const faculty = getOptionByValue(faculties, facultyValue);
    setSelectedFaculty({
      id: faculty.id,
      label: truncateText(faculty.label),
      value: faculty.value, // Keep full value for backend
    });

    facultySelectRef.current?.close();
  };

  const handleSpecialityChange = useCallback(
    (specialityValue: string, id?: number) => {
      setSelectedSpeciality({
        label: truncateText(specialityValue), // Truncate for display
        value: specialityValue, // Keep full value for backend
        id: id,
      });
      specialitySelectRef.current?.close();
    },
    [selectedFaculty?.value],
  );

  const handleSave = () => {
    setLoading(true);
    try {
      selectedSpeciality?.id &&
        postSignupEducation(selectedSpeciality?.id)
          .then((res: any) => {
            saveTokenSecure(
              STORAGE.secureAccessToken,
              res?.data?.tokens?.access,
            );
            saveTokenSecure(
              STORAGE.secureRefreshToken,
              res?.data?.tokens?.refresh,
            );
            setLoading(false);
            router.push({
              pathname: "/(registration)/profile_image",
              params: {
                ...params,
                level: selectedLevel.value,
                year: selectedYear.value,
                faculty: selectedFaculty?.value,
                speciality: selectedSpeciality?.value,
              },
            });
          })
          .catch((error) => {
            setLoading(false);
          });
    } catch (error) {}
  };
  useFocusEffect(
    useCallback(() => {
      const universityObject = JSON.parse(params.university as any);
      dispatch(
        getFacultiesThunk({
          lang: i18n.language,
          univ: universityObject.label,
        }),
      )
        .unwrap()
        .then((res) => {
          if (res && res.length > 0 && res[0]?.id) {
            setPrefixId(res[0].id.toString().slice(0, 3));
          }
        });
    }, [dispatch]),
  );

  useEffect(() => {
    const universityObject = JSON.parse(params.university as any);
    dispatch(
      getFacultiesThunk({
        lang: i18n.language,
        univ: universityObject.label,
      }),
    )
      .unwrap()
      .then((res) => {
        if (selectedFaculty?.id) {
          setPrefixId(selectedFaculty.id.toString().slice(0, 3));
        }
      });
  }, [selectedLevel, selectedYear, selectedFaculty, selectedSpeciality]);

  return (
    <SafeAreaView
      style={{ backgroundColor: Colors[colorScheme].backgroundColor, flex: 1 }}
    >
      {facultyLoading && (
        <View
          style={{
            position: "absolute",
            top: "50%",
            alignSelf: "center",
            zIndex: 1,
          }}
        >
          <ActivityIndicator
            color={Colors[colorScheme].redColor}
            size="large"
          />
        </View>
      )}
      <View style={{ flex: 1 }}>
        <ScrollView
          automaticallyAdjustKeyboardInsets
          contentContainerStyle={{
            justifyContent: "center",
            alignItems: "center",
            paddingHorizontal: 16,
            paddingVertical: 12,
          }}
          keyboardShouldPersistTaps="handled"
          style={{ flex: 1 }}
        >
          <View
            style={{
              maxWidth: "100%",
              flexGrow: 1,
              gap: 24,
              alignItems: "center",
              width: 480,
            }}
          >
            <TextInput
              disabled
              label={t("education_page.university")}
              placeholder={t("education_page.university")}
              value={university.label}
            />
            <View
              style={{
                width: "100%",
                gap: 12,
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <SettingToggle
                label={t("education_page.levelOfEducation")}
                placeholder={t("education_page.levelOfEducation")}
                value={
                  selectedLevel.label || t("education_page.levelOfEducation")
                }
                onPress={() => levelSelectRef.current?.open()}
              />
              <SettingToggle
                label={t("education_page.yearOfGraduation")}
                placeholder={t("education_page.yearOfGraduation")}
                value={
                  selectedYear.label || t("education_page.yearOfGraduation")
                }
                onPress={() => {
                  if (!selectedLevel.value) {
                    // Don't open year selection if level is not selected
                    return;
                  }
                  yearSelectRef.current?.open();
                }}
              />
            </View>
            <SettingToggle
              label={t("education_page.faculty")}
              placeholder={t("education_page.faculty")}
              value={selectedFaculty?.label || t("education_page.faculty")}
              onPress={() => {
                if (!selectedLevel.value || !selectedYear.value) {
                  // Don't open faculty selection if level or year is not selected
                  return;
                }
                facultySelectRef.current?.open();
              }}
            />
            <SettingToggle
              label={t("education_page.speciality")}
              placeholder={t("education_page.speciality")}
              value={
                selectedSpeciality?.label || t("education_page.speciality")
              }
              onPress={() => {
                if (
                  !selectedLevel.value ||
                  !selectedYear.value ||
                  !selectedFaculty?.value
                ) {
                  // Don't open speciality selection if level, year, or faculty is not selected
                  return;
                }
                specialitySelectRef.current?.open();
              }}
            />
            {selectedSpeciality?.value &&
              selectedSpeciality?.id &&
              selectedFaculty?.value &&
              selectedYear.value &&
              selectedLevel.value && (
                <MainButton
                  loading={loading}
                  label={t("personal_information_page.continue").toUpperCase()}
                  onPress={handleSave}
                />
              )}
          </View>
        </ScrollView>
      </View>
      <SettingSelect
        ref={levelSelectRef}
        label={t("education_page.levelOfEducation")}
        options={LEVELS}
        onSelect={handleLevelChange}
        value={selectedLevel.value}
      />
      <SettingSelect
        ref={yearSelectRef}
        label={t("education_page.yearOfGraduation")}
        options={YEARS[selectedLevel.value] || []}
        onSelect={handleYearChange}
        value={selectedYear.value}
      />
      <SettingSelect
        ref={facultySelectRef}
        label={t("education_page.faculty")}
        options={faculties.map((faculty: Option) => ({
          ...faculty,
          label: truncateText(faculty.label),
        }))}
        onSelect={handleFacultyChange}
        value={selectedFaculty?.value}
      />
      <SettingSelect
        ref={specialitySelectRef}
        label={t("education_page.speciality")}
        options={programs.map((program: Option) => ({
          ...program,
          label: truncateText(program.label),
        }))}
        onSelect={handleSpecialityChange}
        value={selectedSpeciality?.value}
      />
    </SafeAreaView>
  );
}
