import CheckmarkSingle from "@/assets/svg/checkmarkSingle";
import SettingSelect, { SettingSelectRef } from "@/components/setting_select";
import SettingToggle from "@/components/setting_toggle";
import TextInput from "@/components/text_input";
import { Colors } from "@/constants/Colors";
import { useAppDispatch } from "@/hooks/redux/useRedux";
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
import { selectProfileInfo } from "@/redux/slices/ProfileSlice/ProfileSlice";
import { setUserMainInfo } from "@/redux/slices/SettingsSlice/asyncthunk";
import { useFocusEffect, useNavigation } from "expo-router";
import i18next from "i18next";
import React, {
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState
} from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  View,
} from "react-native";
import { useSelector } from "react-redux";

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
  phd: [
    { label: "1", value: "1" },
    { label: "2", value: "2" },
    { label: "3", value: "3" },
    { label: "4", value: "4" },
  ],
};

const getOptionByValue = (options: Option[], value: string): Option =>
  options.find((opt) => opt.value === value) || { label: "", value: "" };

export default function EducationInformation() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? "dark";
  const colors = Colors[colorScheme];
  const [prefixId, setPrefixId] = useState<number>(0);
  const dispatch = useAppDispatch();
  const profileInfo = useSelector(selectProfileInfo);
  const faculties = useSelector(selectFaculties);
  const facultyLoading = useSelector(selectFacultyLoading);
  const programs = useSelector(selectPrograms);

  const LEVELS: Option[] = useMemo(
    () => [
      { label: t("education_page.bachelor"), value: "Bachelor" },
      { label: t("education_page.master"), value: "Master" },
    ],
    [t],
  );

  const levelSelectRef = useRef<SettingSelectRef>(null);
  const yearSelectRef = useRef<SettingSelectRef>(null);
  const facultySelectRef = useRef<SettingSelectRef>(null);
  const specialitySelectRef = useRef<SettingSelectRef>(null);

  const [selectedLevel, setSelectedLevel] = useState<Option>();
  const [selectedYear, setSelectedYear] = useState<Option>();
  const [selectedFaculty, setSelectedFaculty] = useState<Option>();
  const [selectedSpeciality, setSelectedSpeciality] = useState<Option>();
  
  // Track initial values for change detection
  const [initialLevel, setInitialLevel] = useState<Option>();
  const [initialYear, setInitialYear] = useState<Option>();
  const [initialFaculty, setInitialFaculty] = useState<Option>();
  const [initialSpeciality, setInitialSpeciality] = useState<Option>();
  
  const navigation = useNavigation();

  // Check if there are any changes
  const hasChanges = useMemo(() => {
    return (
      selectedLevel?.value !== initialLevel?.value ||
      selectedYear?.value !== initialYear?.value ||
      selectedFaculty?.value !== initialFaculty?.value ||
      selectedSpeciality?.value !== initialSpeciality?.value
    );
  }, [selectedLevel, selectedYear, selectedFaculty, selectedSpeciality, initialLevel, initialYear, initialFaculty, initialSpeciality]);

  const handleSaveChanges = useCallback(() => {
    if (!hasChanges) return;
    
    dispatch(
      setUserMainInfo({
        date_of_bird: profileInfo?.date_of_bird,
        region: prefixId,
      }),
    )
      .unwrap()
      .then(() => {
        navigation.goBack();
      });
  }, [hasChanges, selectedSpeciality, profileInfo]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={handleSaveChanges}
          style={{ position: "relative", padding: 10, opacity: hasChanges ? 1 : 0.5 }}
          disabled={!hasChanges}
        >
          <CheckmarkSingle color={colors.textColor} />
        </TouchableOpacity>
      ),
    });
  }, [navigation, handleSaveChanges, hasChanges]);

  useFocusEffect(
    useCallback(() => {
      const edu = profileInfo?.education?.[i18next.language];
      if (!edu) return;

      // Extract stage from learning_program, e.g., "Food Safety [Bachelor's degree]"
      const stageMatch = edu.learning_program.match(/\[(.*?)\]/);
      const stageText = stageMatch?.[1]?.toLowerCase() || "";
      const stageMap: Record<string, string> = {
        "bachelor's degree": "Bachelor",
        "master's degree": "Master",
        "phd degree": "phd",
      };

      const stage = stageMap[stageText]; // fallback if not matched
      const level = getOptionByValue(LEVELS, stage);
      const year = getOptionByValue(YEARS[stage] || [], String(edu.degree));

      const faculty = {
        label: edu.faculty,
        value: edu.faculty,
        id: edu.faculty_id || 0,
      };

      const specialityLabel = edu.learning_program.split(" [")[0];

      const speciality = {
        label: specialityLabel,
        value: specialityLabel,
        id: edu.id || 0,
      };

      setSelectedLevel(level);
      setSelectedYear(year);
      setSelectedFaculty(faculty);
      setSelectedSpeciality(speciality);
      
      // Store initial values for change detection
      setInitialLevel(level);
      setInitialYear(year);
      setInitialFaculty(faculty);
      setInitialSpeciality(speciality);

      dispatch(
        getFacultiesThunk({
          lang: i18n.language,
          univ: profileInfo?.education?.[i18next.language]?.university,
        }),
      )
        .unwrap()
        .then((res) => {
          setPrefixId(res[0]?.id);

          dispatch(
            getProgramsThunk({
              id: profileInfo?.education?.id.toString().slice(0, 3),
              lang: i18n.language,
              stage: profileInfo?.education?.[i18next.language]?.learning_program
                .includes("Bachelor's")
                ? "Bachelor"
                : profileInfo?.education?.[i18next.language]?.learning_program.includes(
                    "Master's",
                  )
                ? "Master"
                : "PhD",
              degree: String(edu.degree),
            }),
          )
            .unwrap()
            .then((res) => {
              setSelectedSpeciality({
                label: res[0]?.learning_program.split(" [")[0],
                value: res[0]?.learning_program.split(" [")[0],
                id: res[0]?.id,
              });
            });
        });
    }, [dispatch]),
  );

  const handleLevelChange = useCallback(
    (levelValue: string) => {
      const level = getOptionByValue(LEVELS, levelValue);
      setSelectedLevel(level);
      
      // Reset all dependent fields
      setSelectedYear(undefined);
      setSelectedFaculty(undefined);
      setSelectedSpeciality(undefined);
      
      levelSelectRef.current?.close();
      yearSelectRef.current?.open();
    },
    [LEVELS],
  );

  const handleYearChange = useCallback(
    (yearValue: string) => {
      const year = getOptionByValue(
        YEARS[selectedLevel?.value || ""] || [],
        yearValue,
      );
      setSelectedYear(year);
      
      // Reset dependent fields
      setSelectedFaculty(undefined);
      setSelectedSpeciality(undefined);
      
      yearSelectRef.current?.close();
      facultySelectRef.current?.open();
    },
    [selectedLevel],
  );

  const handleFacultyChange = (facultyValue: string, id?: number) => {
    const faculty = getOptionByValue(faculties, facultyValue);
    setSelectedFaculty(faculty);
    
    // Reset dependent field
    setSelectedSpeciality(undefined);
    
    facultySelectRef.current?.close();

    if (id && selectedLevel?.value && selectedYear?.value) {
      setPrefixId(id);
      dispatch(
        getProgramsThunk({
          id: +id.toString().slice(0, 3),
          lang: i18next.language,
          stage: selectedLevel.value,
          degree: selectedYear.value,
        }),
      )
        .unwrap()
        .then((res) => {
          const defaultProgram = res[0]?.learning_program.split(" [")[0];
          setSelectedSpeciality({
            label: defaultProgram,
            value: defaultProgram,
            id: res[0]?.id,
          });
          specialitySelectRef.current?.open();
        });
    }
  };

  const handleSpecialityChange = (specialityValue: string, id?: number) => {
    if (id) {
      setPrefixId(id);
    }
    
    setSelectedSpeciality({
      label: specialityValue,
      value: specialityValue,
      id,
    });
    specialitySelectRef.current?.close();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.backgroundColor }}>
      {facultyLoading && (
        <ActivityIndicator
          color={Colors[colorScheme].redColor}
          size="large"
          style={{
            position: "absolute",
            top: "50%",
            alignSelf: "center",
            zIndex: 1,
          }}
        />
      )}

      <ScrollView contentContainerStyle={{ padding: 20, gap: 20 }}>
        <TextInput
          disabled
          label={t("settings.education_information.university")}
          value={profileInfo?.education?.[i18next.language]?.university || ""}
        />

        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <SettingToggle
            label={t("education_page.levelOfEducation")}
            placeholder={t("education_page.levelOfEducation")}
            value={selectedLevel?.label}
            onPress={() => levelSelectRef.current?.open()}
          />
          <SettingToggle
            label={t("education_page.yearOfGraduation")}
            placeholder={t("education_page.yearOfGraduation")}
            value={selectedYear?.label}
            onPress={() => yearSelectRef.current?.open()}
          />
        </View>

        <SettingToggle
          label={t("education_page.faculty")}
          placeholder={t("education_page.faculty")}
          value={selectedFaculty?.label}
          onPress={() => facultySelectRef.current?.open()}
        />

        <SettingToggle
          label={t("education_page.speciality")}
          placeholder={t("education_page.speciality")}
          value={selectedSpeciality?.label}
          onPress={() => specialitySelectRef.current?.open()}
        />
      </ScrollView>

      <SettingSelect
        ref={levelSelectRef}
        label={t("education_page.levelOfEducation")}
        options={LEVELS}
        onSelect={handleLevelChange}
        value={selectedLevel?.value}
      />
      <SettingSelect
        ref={yearSelectRef}
        label={t("education_page.yearOfGraduation")}
        options={YEARS[selectedLevel?.value || ""] || []}
        onSelect={handleYearChange}
        value={selectedYear?.value}
      />
      <SettingSelect
        ref={facultySelectRef}
        label={t("education_page.faculty")}
        options={faculties}
        onSelect={handleFacultyChange}
        value={selectedFaculty?.value}
      />
      <SettingSelect
        ref={specialitySelectRef}
        label={t("education_page.speciality")}
        options={programs}
        onSelect={handleSpecialityChange}
        value={selectedSpeciality?.value}
      />
    </SafeAreaView>
  );
}
