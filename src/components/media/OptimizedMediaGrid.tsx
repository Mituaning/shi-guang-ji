"use client";

import React, { memo, useCallback, useMemo } from "react";
import Image from "next/image";
import { Eye, Download, Trash2, Copy } from "lucide-react";

import { VirtualList } from "@/components/common/VirtualList";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { mediaUtils } from "@/stores/mediaStore";
import type { MediaFile } from "@/types/database";

interface OptimizedMediaGridProps {
  files: MediaFile[];
  containerHeight?: number;
  onFileSelect?: (file: MediaFile) => void;
  onDownload?: (file: MediaFile) => void;
  onCopyLink?: (file: MediaFile) => void;
  onFileDelete?: (file: MediaFile) => void;
  selectable?: boolean;
  selectedFiles?: MediaFile[];
  onSelectionChange?: (files: MediaFile[]) => void;
  onLoadMore?: () => void;
  hasMore?: boolean;
  loading?: boolean;
  itemsPerRow?: number;
}

interface MediaItemProps {
  file: MediaFile;
  selectable?: boolean;
  selected?: boolean;
  onToggleSelect?: (file: MediaFile, selected: boolean) => void;
  onPreview?: (file: MediaFile) => void;
  onDownload?: (file: MediaFile) => void;
  onCopyLink?: (file: MediaFile) => void;
  onDelete?: (file: MediaFile) => void;
}

const MediaItem = memo<MediaItemProps>(
  ({
    file,
    selectable,
    selected,
    onToggleSelect,
    onPreview,
    onDownload,
    onCopyLink,
    onDelete,
  }) => {
    const isImage = mediaUtils.isImage(file.mime_type);
    const fileUrl = file.file_url || file.file_path;

    const handleCardClick = useCallback(() => {
      if (selectable) {
        onToggleSelect?.(file, !selected);
        return;
      }
      onPreview?.(file);
    }, [file, onPreview, onToggleSelect, selectable, selected]);

    const handleSelectChange = useCallback(
      (event: React.ChangeEvent<HTMLInputElement>) => {
        onToggleSelect?.(file, event.target.checked);
      },
      [file, onToggleSelect]
    );

    const stopPropagation = useCallback((event: React.MouseEvent) => {
      event.stopPropagation();
    }, []);

    return (
      <Card
        className={cn(
          "group relative cursor-pointer overflow-hidden transition-all duration-200 hover:shadow-lg",
          selected && "ring-2 ring-primary"
        )}
        onClick={handleCardClick}
      >
        {selectable && (
          <div className="absolute left-3 top-3 z-10">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-primary bg-white/80 text-primary shadow"
              checked={selected}
              onChange={handleSelectChange}
              onClick={stopPropagation}
            />
          </div>
        )}

        <div className="relative aspect-square w-full bg-muted">
          {isImage ? (
            <Image
              src={fileUrl}
              alt={file.filename}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-muted/40 text-sm text-muted-foreground">
              {mediaUtils.getFileExtension(file.filename).toUpperCase() || "FILE"}
            </div>
          )}

          <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/40 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
            <Button size="icon" variant="secondary" className="h-9 w-9" onClick={(event) => {
              stopPropagation(event);
              onPreview?.(file);
            }}>
              <Eye className="h-4 w-4" />
            </Button>
            <Button size="icon" variant="secondary" className="h-9 w-9" onClick={(event) => {
              stopPropagation(event);
              onDownload?.(file);
            }}>
              <Download className="h-4 w-4" />
            </Button>
            <Button size="icon" variant="secondary" className="h-9 w-9" onClick={(event) => {
              stopPropagation(event);
              onCopyLink?.(file);
            }}>
              <Copy className="h-4 w-4" />
            </Button>
            {onDelete && (
              <Button size="icon" variant="destructive" className="h-9 w-9" onClick={(event) => {
                stopPropagation(event);
                onDelete(file);
              }}>
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        <CardContent className="space-y-1 p-3">
          <p className="truncate text-sm font-medium" title={file.filename}>
            {file.filename}
          </p>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{mediaUtils.formatFileSize(file.file_size || 0)}</span>
            <span>{new Date(file.created_at).toLocaleDateString()}</span>
          </div>
        </CardContent>
      </Card>
    );
  }
);

MediaItem.displayName = "MediaItem";

interface MediaRowProps {
  files: MediaFile[];
  itemsPerRow: number;
  selectable?: boolean;
  selectedFiles?: MediaFile[];
  onSelectionChange?: (files: MediaFile[]) => void;
  onPreview?: (file: MediaFile) => void;
  onDownload?: (file: MediaFile) => void;
  onCopyLink?: (file: MediaFile) => void;
  onDelete?: (file: MediaFile) => void;
}

const MediaRow = memo<MediaRowProps>(
  ({
    files,
    itemsPerRow,
    selectable,
    selectedFiles,
    onSelectionChange,
    onPreview,
    onDownload,
    onCopyLink,
    onDelete,
  }) => {
    const handleToggleSelect = useCallback(
      (file: MediaFile, selected: boolean) => {
        if (!onSelectionChange || !selectedFiles) return;
        if (selected) {
          onSelectionChange([...selectedFiles, file]);
        } else {
          onSelectionChange(selectedFiles.filter((item) => item.id !== file.id));
        }
      },
      [onSelectionChange, selectedFiles]
    );

    const placeholders = Math.max(0, itemsPerRow - files.length);

    return (
      <div
        className="grid gap-4 px-2"
        style={{ gridTemplateColumns: `repeat(${itemsPerRow}, minmax(0, 1fr))` }}
      >
        {files.map((file) => (
          <MediaItem
            key={file.id}
            file={file}
            selectable={selectable}
            selected={selectedFiles?.some((item) => item.id === file.id)}
            onToggleSelect={handleToggleSelect}
            onPreview={onPreview}
            onDownload={onDownload}
            onCopyLink={onCopyLink}
            onDelete={onDelete}
          />
        ))}
        {Array.from({ length: placeholders }).map((_, index) => (
          <div key={`placeholder-${index}`} />
        ))}
      </div>
    );
  }
);

MediaRow.displayName = "MediaRow";

export const OptimizedMediaGrid = memo<OptimizedMediaGridProps>(
  ({
    files,
    containerHeight = 640,
    onFileSelect,
    onDownload,
    onCopyLink,
    onFileDelete,
    selectable = false,
    selectedFiles = [],
    onSelectionChange,
    onLoadMore,
    hasMore = false,
    loading = false,
    itemsPerRow = 4,
  }) => {
    const fileRows = useMemo(() => {
      const rows: MediaFile[][] = [];
      for (let index = 0; index < files.length; index += itemsPerRow) {
        rows.push(files.slice(index, index + itemsPerRow));
      }
      return rows;
    }, [files, itemsPerRow]);

    const renderRow = useCallback(
      (row: MediaFile[], rowIndex: number) => (
        <MediaRow
          key={`media-row-${rowIndex}`}
          files={row}
          itemsPerRow={itemsPerRow}
          selectable={selectable}
          selectedFiles={selectedFiles}
          onSelectionChange={onSelectionChange}
          onPreview={onFileSelect}
          onDownload={onDownload}
          onCopyLink={onCopyLink}
          onDelete={onFileDelete}
        />
      ),
      [itemsPerRow, selectable, selectedFiles, onSelectionChange, onFileSelect, onDownload, onCopyLink, onFileDelete]
    );

    const getRowHeight = useCallback(() => 320, []);

    if (files.length === 0) {
      return null;
    }

    return (
      <div className="relative">
        <VirtualList
          items={fileRows}
          itemHeight={getRowHeight}
          containerHeight={containerHeight}
          renderItem={renderRow}
          overscan={2}
          loadMore={onLoadMore}
          hasMore={hasMore}
          loading={loading}
          threshold={200}
          className="media-virtual-grid"
        />
        {loading && (
          <div className="absolute inset-x-0 bottom-3 flex justify-center text-sm text-muted-foreground">
            加载中...
          </div>
        )}
      </div>
    );
  }
);

OptimizedMediaGrid.displayName = "OptimizedMediaGrid";
