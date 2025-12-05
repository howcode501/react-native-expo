import {
  useCommentsBottomSheetContext,
  useFeedOptionsBottomSheetContext,
  useReportBottomSheetContext,
  useRepostBottomSheetContext,
} from "@/app/_layout";
import DeleteOutlinedIcon from "@/assets/svg/delete_outlined";
import IonShareOutline from "@/assets/svg/ion_share_outline";
import ReportIcon from "@/assets/svg/report";
import Conf from '@/components/Conf';
import PostPreviewSkeleton from "@/components/skeleton/post-preview-skeleton";
import { Colors } from "@/constants/Colors";
import { useAppDispatch, useAppSelector } from "@/hooks/redux/useRedux";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useCrypto } from "@/hooks/useCripto";
import { useSaved } from "@/hooks/useSaved";
import { getConfCommentsThunk } from "@/redux/slices/feedSlice/asyncthunk";
import {
  setCleanComments,
  setFeedTypeObj,
  setPostId,
} from "@/redux/slices/feedSlice/FeedSlice";
import { getConfByIdThunk } from "@/redux/slices/postsSlice/asyncThunk";
import {
  selectConfById,
  selectLoading,
} from "@/redux/slices/postsSlice/PostsSlice";
import { selectUser } from "@/redux/slices/ProfileSlice/ProfileSlice";
import { shareLink } from "@/utils/share/shareLink";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView } from "react-native";
import { useSelector } from "react-redux";

export default function ConfPreview() {
  const { confId } = useLocalSearchParams<{ confId: string }>();
  const dispatch = useAppDispatch();
  const conf = useSelector(selectConfById);
  const colorScheme = useColorScheme() ?? "dark";
  const { t } = useTranslation();
  const colors = Colors[colorScheme];
  const loading = useSelector(selectLoading);
  const { saved } = useSaved();
  const user = useAppSelector(selectUser);
  const { openFeedOptions } = useFeedOptionsBottomSheetContext();
  const { openReport } = useReportBottomSheetContext();
  const { openComments } = useCommentsBottomSheetContext();
  const { openRepost } = useRepostBottomSheetContext();
  const { encryptData } = useCrypto();
  const router = useRouter();

  useEffect(() => {
    dispatch(getConfByIdThunk(Number(confId)));
  }, []);

  const onSave = (
    id: number,
    feedType: string,
    isSaved: boolean,
    savedId: number,
  ) => {
    saved({
      id: id,
      feedType: feedType,
      isSaved: isSaved,
      savedId: savedId,
    });
  };

  const handleShare = (item: any) => {
    if (item.feed_type && item.id) {
      const encryptedId = encryptData(item.id);
      if (encryptedId) {
        shareLink({
          type: item.feed_type,
          id: encryptedId,
        });
      }
    }
  };

  const handleReport = (item: any) => {
    openReport({
      heading: { t:("reporting.confirm") },
      items: [
        { label: t("reporting.option_1"), needsDescription: false },
        { label: t("reporting.option_2"), needsDescription: false },
        { label: t("reporting.option_3"), needsDescription: false },
        { label: t("reporting.option_4"), needsDescription: false },
        { label: t("reporting.option_5"), needsDescription: false },
        { label: t("reporting.option_6"), needsDescription: false },
        { label: t("reporting.option_7"), needsDescription: true }, // Only this one requires text input
      ],
      publication: {
        id: item.id,
        feed_type: item.feed_type,
      },
    });
  };

  const handleDelete = (item: any) => {
    // For now, just log as conf delete functionality might not be implemented yet
    // TODO: Implement conf deletion when API is available
  };

  const onComment = (item: any) => {
    dispatch(setPostId(item.id));
    dispatch(setFeedTypeObj(item.feed_type));
    dispatch(setCleanComments());
    dispatch(getConfCommentsThunk({ id: item.id, url: null }));
    openComments({ post: item, comments: [] });
  };

  const onRepost = (item: any) => {
    openRepost({ post: item, type: "create" });
  };

  const handleConfOptions = useCallback((item: any) => {
    const isMyPublication = item?.created_by?.id === user?.id;
    const firstGroup = [
      {
        icon: <IonShareOutline color={Colors[colorScheme].textColor} />,
        label: t("share"),
        onPress: () => handleShare(item),
      },
    ];

    const secondGroup = [];

    if (!isMyPublication) {
      secondGroup.push({
        icon: <ReportIcon color={Colors[colorScheme].redColor} />,
        label: t("settings.settings.report_problem.report"),
        onPress: () => handleReport(item),
        labelColor: Colors[colorScheme].redColor,
      });
    }

    if (isMyPublication) {
      secondGroup.push({
        icon: <DeleteOutlinedIcon color={Colors[colorScheme].redColor} />,
        label: t("settings.delete_account.delete"),
        onPress: () => handleDelete(item),
        labelColor: Colors[colorScheme].redColor,
      });
    }

    openFeedOptions({
      buttonGroups: [firstGroup, secondGroup],
    });
  }, [Colors, colorScheme, handleShare, handleReport, handleDelete, openFeedOptions, user?.id]);

  return (
    <ScrollView 
      style={{ backgroundColor: colors.backgroundColor }}
      contentContainerStyle={{ paddingVertical: 16 }}
      showsVerticalScrollIndicator={false}
    >
      {loading ? (
        <PostPreviewSkeleton />
      ) : (
        <Conf
          content={conf?.content}
          detailed_markdown={conf?.detailed_markdown}
          created_at={conf?.created_date}
          commentsCount={conf?.comments_count}
          likesCount={conf?.likes?.count}
          isLiked={conf?.likes?.is_liked}
          repostsCount={conf?.reposts_count}
          isConf={true}
          id={conf?.id}
          feedType={conf?.feed_type}
          isSaved={conf?.is_saved?.saved}
          savedId={conf?.is_saved?.id}
          openFrom={"Conf"}
          onSave={onSave}
          onCommentsPress={() => onComment(conf)}
          onRepostPress={() => onRepost(conf)}
          onOptionsPress={() => handleConfOptions(conf)}
        />
      )}
    </ScrollView>
  );
}
