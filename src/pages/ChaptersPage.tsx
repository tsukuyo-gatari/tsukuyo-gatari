import { Box, Button } from "@mui/material"
import { useLocation, useNavigate, useParams } from "react-router-dom"
import { ChapterTitle, type ChapterTitleProps } from "../components/content/ChapterTitle"
import { TsukiMessage } from "../components/content/TsukiMessage"
import { ChapterContent, type ChapterBreakpoints } from "../components/content/ChapterContent"
import { CommentsView, type CommentsViewProps } from "../components/comment/CommentsView"
import { useChapter } from "../hooks/content/useChapter"
import { ChaptersLink } from "../components/ui/ChaptersLink"
import { VideoViews, type VideoViewsProp } from "../components/content/VideoViews"
import { useChapterData } from "../hooks/dataReader/chapterReader"

export interface ChapterPageProps {
    chapterFile?: string;
    /** Translated chapter files by language code (e.g. EN). The original Spanish is chapterFile. */
    languageFiles?: Record<string, string>;
    titleData?: ChapterTitleProps;
    tsukiMessage1Data?: {
        breakpoint: number;
        moonImageSrc?: string;
    },
    tsukiMessage2Data?: {
        breakpoint: number;
        moonImageSrc?: string;
    },
    chapterLargeBreakpoints?: ChapterBreakpoints[];
    chapterSmallBreakpoints?: ChapterBreakpoints[];
    nextChapterLink?: string;
    previousChapterLink?: string;
    listChaptersLink?: string;
    videoLinks?: VideoViewsProp[];
    commentsSection?: CommentsViewProps;
}

export const ChapterPage = (props: ChapterPageProps) => {
    const params = useParams();
    const { pathname } = useLocation();
    const navigate = useNavigate();
    // Language comes from the optional last URL segment (…/chapter-1/en). Spanish when absent or not translated.
    const urlLang = params.lang?.toUpperCase();
    const lang = urlLang && props.languageFiles?.[urlLang] ? urlLang : undefined;
    const readingLanguage = lang === 'VIE' || lang === 'VI' ? 'vi' : lang === 'EN' ? 'en' : undefined;
    const languages = Object.keys(props.languageFiles ?? {});
    const basePath = (params.lang ? pathname.replace(/[^/]+\/?$/, '') : pathname).replace(/\/?$/, '/');
    const withLang = (link?: string) => link && lang ? link.replace(/\/?$/, '/') + lang.toLowerCase() : link;
    const { paragraphs, tsukiMessage1, tsukiMessage2 } = useChapter({ chapterFile: lang ? props.languageFiles?.[lang] : props.chapterFile });


    return (
        <Box width="100vw" component="main" display={'flex'} flexDirection={'column'}>
            <ChapterTitle {...props.titleData} />
            {languages.length > 0 && <Box display={'flex'} justifyContent={'flex-end'} gap={1} bgcolor={'black'} paddingX={2} paddingY={1}>
                {[undefined, ...languages].map((option) => (
                    <Button key={option ?? 'ES'} size="small" variant={option === lang ? 'outlined' : 'text'} sx={{ color: 'white', borderColor: 'white' }}
                        onClick={() => navigate(basePath + (option?.toLowerCase() ?? ''))}>
                        {option ?? 'ES'}
                    </Button>
                ))}
            </Box>}
            <Box display="contents" lang={readingLanguage ?? 'es'} className={readingLanguage ? 'translated-chapter' : undefined}>
                {tsukiMessage1.length > 0 && props.tsukiMessage1Data && <TsukiMessage paragraphs={tsukiMessage1} {...props.tsukiMessage1Data} />}
                <ChapterContent paragraphs={paragraphs} largeBreakpoints={props.chapterLargeBreakpoints}
                    smallBreakpoints={props.chapterSmallBreakpoints} />
                {props.tsukiMessage2Data && (tsukiMessage2.length > 0 || props.tsukiMessage2Data.moonImageSrc) && (
                    <TsukiMessage paragraphs={tsukiMessage2} {...props.tsukiMessage2Data} />
                )}
            </Box>
            <ChaptersLink nextChapterLink={withLang(props.nextChapterLink)} previousChapterLink={withLang(props.previousChapterLink)} listChaptersLink={props.listChaptersLink} />
            {props.videoLinks && <VideoViews videoViews={props.videoLinks} />}
            <CommentsView {...props.commentsSection} />
        </Box>
    )
}

export const FileChapterPage = (props: { filePath: string }) => {
    const { chapterData } = useChapterData({ filePath: props.filePath })
    
    return <ChapterPage {...chapterData} />
}
