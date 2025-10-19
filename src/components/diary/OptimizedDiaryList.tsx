"use client";

import { memo, useCallback } from "react";
import Link from "next/link";
import { Calendar, Edit } from "lucide-react";

import { VirtualList } from "@/components/common/VirtualList";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { diaryUtils } from "@/utils/diary";
import type { Diary } from "@/types/database";

interface OptimizedDiaryListProps {
  diaries: Diary[];
  containerHeight?: number;
  onLoadMore?: () => void;
  hasMore?: boolean;
  loading?: boolean;
}

const DiaryItem = memo<{ diary: Diary }>(({ diary }) => (
  <Card className="mx-4 mb-4 transition-shadow hover:shadow-md">
    <CardHeader>
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <CardTitle className="line-clamp-1">
            <Link href={`/diary/${diary.id}`} className="transition-colors hover:text-primary">
              {diary.title || "无标题日记"}
            </Link>
          </CardTitle>
          <CardDescription className="flex items-center space-x-2">
            <Calendar className="h-4 w-4" />
            <span>{diaryUtils.formatDate(diary.created_at)}</span>
          </CardDescription>
        </div>
        <Button variant="ghost" size="sm" asChild>
          <Link href={`/diary/${diary.id}/edit`}>
            <Edit className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    </CardHeader>
    <CardContent>
      <p className="text-muted-foreground line-clamp-3">{diaryUtils.getExcerpt(diary.content)}</p>
    </CardContent>
  </Card>
));

DiaryItem.displayName = "DiaryItem";

export const OptimizedDiaryList = memo<OptimizedDiaryListProps>(
  ({ diaries, containerHeight = 600, onLoadMore, hasMore = false, loading = false }) => {
    const renderDiaryItem = useCallback((diary: Diary) => <DiaryItem diary={diary} />, []);

    const getItemHeight = useCallback((_: number, diary: Diary) => {
      const baseHeight = 180;
      const extraHeight = Math.min(diaryUtils.getExcerpt(diary.content).length / 10, 60);
      return baseHeight + extraHeight;
    }, []);

    if (diaries.length === 0) {
      return null;
    }

    return (
      <VirtualList
        items={diaries}
        itemHeight={getItemHeight}
        containerHeight={containerHeight}
        renderItem={renderDiaryItem}
        overscan={3}
        loadMore={onLoadMore}
        hasMore={hasMore}
        loading={loading}
        threshold={100}
        className="diary-virtual-list"
      />
    );
  }
);

OptimizedDiaryList.displayName = "OptimizedDiaryList";
