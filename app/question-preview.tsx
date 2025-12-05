import {
  useAnswersBottomSheetContext,
  useFeedOptionsBottomSheetContext,
  useLikesBottomSheetContext,
  useReportBottomSheetContext,
  useRepostBottomSheetContext,
} from "@/app/_layout";
import DeleteOutlinedIcon from "@/assets/svg/delete_outlined";
import EditIcon from "@/assets/svg/edit-icon";
import IonShareOutline from "@/assets/svg/ion_share_outline";
import ReportIcon from "@/assets/svg/report";
import { deleteQuestion, getAnswerById, postQuestionReact } from "@/axios/services/feedService";
import Question from "@/components/question";
import QuestionPreviewSkeleton from "@/components/skeleton/question-preview-skeleton";
import { Colors } from "@/constants/Colors";
import { actions, obj, RATE } from "@/constants/feed/actions";
import { useAppDispatch, useAppSelector } from "@/hooks/redux/useRedux";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useCrypto } from "@/hooks/useCripto";
import { useSaved } from "@/hooks/useSaved";
import { getLikesThunk, refreshMixedFeedsThunk } from "@/redux/slices/feedSlice/asyncthunk";
import { selectAnswers, setAnswers, setUpdateMixedFeedQuestionVote } from "@/redux/slices/feedSlice/FeedSlice";
import { getQuestionByIdThunk } from "@/redux/slices/postsSlice/asyncThunk";
import {
  selectLoading,
  selectQuestionById,
  setUpdateQuestionByIdVote,
} from "@/redux/slices/postsSlice/PostsSlice";
import { selectUser } from "@/redux/slices/ProfileSlice/ProfileSlice";
import { getMixedFeed } from "@/redux/slices/SearchSlice/asyncThunk";
import { shareLink } from "@/utils/share/shareLink";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect } from "react";
import { useTranslation } from 'react-i18next';
import { ScrollView } from "react-native";
import { useSelector } from "react-redux";


export default function QuestionPreview() {
  const colorScheme = useColorScheme() ?? "dark";
  const { questionId, openQuestionAnswers } = useLocalSearchParams<{
    questionId: string;
    openQuestionAnswers?: string;
  }>();
  const dispatch = useAppDispatch();
  const { t } = useTranslation();
  const loading = useSelector(selectLoading);
  const item = useSelector(selectQuestionById);
  const answerList = useAppSelector(selectAnswers);
  const { openLikes } = useLikesBottomSheetContext(); // Usage example for LikesBottomSheet
  const { openAnswers } = useAnswersBottomSheetContext(); // Usage example for CommentsBottomSheet
  const colors = Colors[colorScheme];
  const { openFeedOptions, closeFeedOptions } =
    useFeedOptionsBottomSheetContext();
  const { openRepost, closeRepost } = useRepostBottomSheetContext();
  const { openReport } = useReportBottomSheetContext();
  const user = useAppSelector(selectUser);
  const { saved } = useSaved();
  const { encryptData } = useCrypto();

  useEffect(() => {
    if (questionId) {
      dispatch(getQuestionByIdThunk(+questionId));
    }
  }, [questionId]);

  useEffect(() => {
    if (!item?.id) return;
    if (openQuestionAnswers === "true") {
      onGetAnswer(item.id);
      openAnswers({
        answers: answerList,
        id: item.id,
        onAnswerOptionsPress: (answerId: string) =>
          openFeedOptions({
            buttonGroups: [
              [
                {
                  icon: (
                    <IonShareOutline color={Colors[colorScheme].textColor} />
                  ),
                  label: t("answer_actions.share"),
                  onPress: () => console.log("Share answer", answerId),
                },
              ],
              [
                {
                  icon: <ReportIcon color={Colors[colorScheme].redColor} />,
                  label: t("answer_actions.report"),
                  onPress: () => console.log("Report answer", answerId),
                  labelColor: Colors[colorScheme].redColor,
                },
                {
                  icon: (
                    <DeleteOutlinedIcon color={Colors[colorScheme].redColor} />
                  ),
                  label: t("answer_actions.delete"),
                  onPress: () => console.log("Delete answer", answerId),
                  labelColor: Colors[colorScheme].redColor,
                },
              ],
            ],
          }),
      });
      
      // Clear the parameter after opening the bottom sheet once
      router.setParams({ openQuestionAnswers: undefined });
    }
  }, [item]);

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

  const handleDelete = async (item: any) => {
    closeFeedOptions();
    try {
      await deleteQuestion(item.id);
      
      // Refresh the feed to remove the deleted item
      dispatch(refreshMixedFeedsThunk());
      
      // Refresh search recommendations to remove the deleted item
      dispatch(getMixedFeed());
      
      // Navigate back after successful deletion
      router.back();
    } catch (error) {
      // TODO: Show error message to user
    }
  };

  const handleReport = (item: any) => {
    openReport({
      items: [
        { label: t("reporting.option_1"), needsDescription: false },
        { label: t("reporting.option_2"), needsDescription: false },
        { label: t("reporting.option_3"), needsDescription: false },
        { label: t("reporting.option_4"), needsDescription: false },
        { label: t("reporting.option_5"), needsDescription: false },
        { label: t("reporting.option_6"), needsDescription: false },
        { label: t("reporting.option_7"), needsDescription: true },
      ],
      publication: {
        id: item.id,
        feed_type: item.feed_type,
      },
    });
  };

  const handleEdit = (item: any) => {
    closeFeedOptions();
    router.push({
      pathname: "/edit_question",
      params: { questionId: item.id },
    });
  };

  const onLikes = (item: any) => {
    dispatch(
      getLikesThunk({
        id: item.id,
        type: item.feed_type,
      }),
    );
    openLikes({ post: item, users: [] });
  };
  const handleSavedPress = (
    id: number,
    feedType: string,
    isSaved: boolean,
    savedId: number | null,
  ) => {
    saved({
      id,
      feedType,
      isSaved,
      savedId,
    });
  };
  const onGetAnswer = (id: number) => {
    getAnswerById({
      id: id,
        url: null,
    }).then((res) => {
      dispatch(setAnswers(res.data));
    });
  };
  const onDownvote = (item: any) => {
    const userId = user.id;
    const isCurrentlyUpvoted = item.rating.up.includes(userId);
    const isCurrentlyDownvoted = item.rating.down.includes(userId);

    if (isCurrentlyDownvoted) {
      // Case: Already downvoted → Remove downvote
      postQuestionReact({
        action: actions.UN_RATE_ACTION,
        rate: RATE.DOWN,
        obj: obj.QUESTION,
        id: item.id,
      }).then((res) => {
        dispatch(
          setUpdateMixedFeedQuestionVote({
            id: item.id,
            rating: res.data.rating,
          }),
        );
        dispatch(
          setUpdateQuestionByIdVote({
            id: item.id,
            rating: res.data.rating,
          }),
        );
      }).catch((error) => {
        console.error('Downvote removal failed:', error);
      });
    } else {
      // Case: Not downvoted (could be upvoted or neutral) → Add downvote
      // The API will handle removing upvote if it exists
      postQuestionReact({
        action: actions.RATE_ACTION,
        rate: RATE.DOWN,
        obj: obj.QUESTION,
        id: item.id,
      }).then((res) => {
        dispatch(
          setUpdateMixedFeedQuestionVote({
            id: item.id,
            rating: res.data.rating,
          }),
        );
        dispatch(
          setUpdateQuestionByIdVote({
            id: item.id,
            rating: res.data.rating,
          }),
        );
      }).catch((error) => {
        console.error('Downvote failed:', error);
      });
    }
  };

  const onUpVote = (item: any) => {
    const userId = user.id;
    const isCurrentlyUpvoted = item.rating.up.includes(userId);
    const isCurrentlyDownvoted = item.rating.down.includes(userId);

    if (isCurrentlyUpvoted) {
      // Case: Already upvoted → Remove upvote
      postQuestionReact({
        action: actions.UN_RATE_ACTION,
        rate: RATE.UP,
        obj: obj.QUESTION,
        id: item.id,
      }).then((res) => {
        dispatch(
          setUpdateMixedFeedQuestionVote({
            id: item.id,
            rating: res.data.rating,
          }),
        );
        dispatch(
          setUpdateQuestionByIdVote({
            id: item.id,
            rating: res.data.rating,
          }),
        );
      }).catch((error) => {
        console.error('Upvote removal failed:', error);
      });
    } else {
      // Case: Not upvoted (could be downvoted or neutral) → Add upvote
      // The API will handle removing downvote if it exists
      postQuestionReact({
        action: actions.RATE_ACTION,
        rate: RATE.UP,
        obj: obj.QUESTION,
        id: item.id,
      }).then((res) => {
        dispatch(
          setUpdateMixedFeedQuestionVote({
            id: item.id,
            rating: res.data.rating,
          }),
        );
        dispatch(
          setUpdateQuestionByIdVote({
            id: item.id,
            rating: res.data.rating,
          }),
        );
      }).catch((error) => {
        console.error('Upvote failed:', error);
      });
    }
  };

  return (
    <ScrollView 
      style={{ backgroundColor: colors.backgroundColor }}
      contentContainerStyle={{ paddingVertical: 16 }}
      showsVerticalScrollIndicator={false}
    >
      {loading ? (
        <QuestionPreviewSkeleton />
      ) : (
        <Question
          onAnswersPress={() => {
            onGetAnswer(item.id);
            openAnswers({
              answers: answerList,
              id: item.id,
              onAnswerOptionsPress: (answerId: string) =>
                openFeedOptions({
                  buttonGroups: [
                    [
                      {
                        icon: (
                          <IonShareOutline
                            color={Colors[colorScheme].textColor}
                          />
                        ),
                        label: t("answer_actions.share"),
                        onPress: () => console.log("Share answer", answerId),
                      },
                    ],
                    [
                      {
                        icon: (
                          <ReportIcon color={Colors[colorScheme].redColor} />
                        ),
                        label: t("answer_actions.report"),
                        onPress: () => console.log("Report answer", answerId),
                        labelColor: Colors[colorScheme].redColor,
                      },
                      {
                        icon: (
                          <DeleteOutlinedIcon
                            color={Colors[colorScheme].redColor}
                          />
                        ),
                        label: t("answer_actions.delete"),
                        onPress: () => console.log("Delete answer", answerId),
                        labelColor: Colors[colorScheme].redColor,
                      },
                    ],
                  ],
                }),
            });
          }}
          onOptionsPress={() => {
            // Check if current user is the creator of the publication
            const isMyPublication = item?.created_by?.id === user?.id;

            // Build button groups conditionally
            const firstGroup = [];

            // Only add edit button if it's the user's own publication
            if (isMyPublication) {
              firstGroup.push({
                icon: (
                  <EditIcon color={Colors[colorScheme].textColor} />
                ),
                label: t("edit.edit"),
                onPress: () => handleEdit(item),
              });
            }

            firstGroup.push({
              icon: (
                <IonShareOutline color={Colors[colorScheme].textColor} />
              ),
              label: t("answer_actions.share"),
              onPress: () => handleShare(item),
            });

            const secondGroup = [
              {
                icon: <ReportIcon color={Colors[colorScheme].redColor} />,
                label: t("answer_actions.report"),
                onPress: () => handleReport(item),
                labelColor: Colors[colorScheme].redColor,
              },
            ];

            // Only add delete button if it's the user's own publication
            if (isMyPublication) {
              secondGroup.push({
                icon: (
                  <DeleteOutlinedIcon
                    color={Colors[colorScheme].redColor}
                  />
                ),
                label: t("answer_actions.delete"),
                onPress: () => handleDelete(item),
                labelColor: Colors[colorScheme].redColor,
              });
            }

            openFeedOptions({
              buttonGroups: [firstGroup, secondGroup],
            });
          }}
          onRepostPress={() => openRepost({ post: item })}
          avatar_url={item?.created_by?.avatar}
          creator={`${item?.created_by?.first_name} ${item?.created_by?.last_name}`}
          title={item?.title}
          created_at={item?.created_date}
          description={item?.content}
          detailed_markdown={item?.detailed_markdown}
          media={item?.images}
          answersCount={item?.answers_count}
          downvotesCount={item?.rating?.down?.length}
          upvotesCount={item?.rating?.up?.length}
          isUpvoted={item?.rating?.up?.includes(user?.id)}
          isDownvoted={item?.rating?.down?.includes(user?.id)}
          onDownvote={() => onDownvote(item)}
          onDownvotesPress={() => console.log("Downvotes")}
          onUpvote={() => onUpVote(item)}
          onUpvotesPress={() => console.log("Upvotes")}
          repostsCount={item?.reposts_count}
          feedType={item?.feed_type}
          id={item?.id}
          isSaved={item?.is_saved?.saved}
          savedId={item?.is_saved?.id}
          onSavedPress={handleSavedPress}
          created_by={item?.created_by}
          from="question-preview"
        />
      )}
    </ScrollView>
  );
}
