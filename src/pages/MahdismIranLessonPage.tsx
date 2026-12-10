import { useParams } from 'react-router'

import { CourseLessonView } from '../components/CourseViews'
import { mahdismIranCourse, mahdismIranLessonById, sortedMahdismIranLessons } from '../data/mahdismIran'
import { NotFound } from './NotFound'

export function MahdismIranLessonPage() {
  const { lessonId } = useParams()
  const lesson = lessonId ? mahdismIranLessonById.get(lessonId) : undefined

  if (!lesson) return <NotFound />

  return (
    <CourseLessonView
      course={mahdismIranCourse}
      lesson={lesson}
      lessons={sortedMahdismIranLessons}
      basePath="/learn/mahdism-iran"
    />
  )
}
