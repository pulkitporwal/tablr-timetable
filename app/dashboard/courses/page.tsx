"use client"
import { PermissionGuard } from '@/components/permission-guard'
import { Separator } from '@/components/ui/separator'
import React, { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'

import { DataTable } from '@/components/ui/data-table'
import { Course } from '@/types'
import { columns, CourseWithRelations } from './columns'
import LoadingComponent from '@/components/ui/loading'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const CoursePage = () => {
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await fetch('/api/courses')
        const data = await response.json()

        if (data.success) {
          setCourses(Array.isArray(data?.data) ? (data.data as Course[]) : [])
        } else {
          toast.error(data.msg || 'Failed to load courses')
        }
      } catch (error) {
        console.error('Error fetching courses:', error)
        toast.error('Failed to load courses')
      } finally {
        setLoading(false)
      }
    }
    fetchCourses()
  }, [])

  const handleBulkDelete = async (selectedRows: Course[]) => {
    if (selectedRows.length === 0) return

    const confirmed = window.confirm(
      `Are you sure you want to delete ${selectedRows.length} course(s)? This action cannot be undone.`
    )

    if (!confirmed) return

    try {
      const ids = selectedRows.map((row) => row._id)

      const response = await fetch('/api/courses/bulk', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ids })
      })

      const data = await response.json()

      if (data.success) {
        setCourses((prev) => prev.filter((course) => !ids.includes(course._id)))
        toast.success(`Successfully deleted ${ids.length} course(s)`)
      } else {
        toast.error(data.msg || 'Failed to delete courses')
      }
    } catch (error) {
      console.error('Error deleting courses:', error)
      toast.error('An error occurred while deleting courses') 
    }
  }

  const filteredCourses = useMemo(() => {
    const query = searchTerm.trim().toLowerCase()
    if (!query) return courses

    return courses.filter(course => {
      const nameMatch = course.courseName?.toLowerCase().includes(query)
      const codeMatch = course.courseCode?.toLowerCase().includes(query)
      const programMatches = Array.isArray(course.programCodes)
        ? course.programCodes.some(code => code.toLowerCase().includes(query))
        : false

      return nameMatch || codeMatch || programMatches
    })
  }, [courses, searchTerm])

  const creditFilters = useMemo(() => {
    const uniqueCredits = Array.from(new Set(courses.map((course) => course.credits))).filter(
      (credit) => typeof credit === 'number'
    )
    return uniqueCredits.map((credit) => credit.toString())
  }, [courses])

  return (
    <PermissionGuard requiredPermissions={['courses.read']}>
      <div>
        <div className="mb-8 space-y-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-neutral-900 mb-2">Courses</h1>
              <p className="text-neutral-600">View and manage courses</p>
            </div>
            <Link href="/dashboard/courses/create">
              <Button>Add Course</Button>
            </Link>
          </div>
          {/* <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <Input
              placeholder="Search by course, code, or program"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              className="w-full md:w-80"
            />
          </div> */}
        </div>
        <Separator />
        <div className="mt-8">
          {loading ? (
            <LoadingComponent size='10' />
          ) : (
            <DataTable<any, any>
              columns={columns}
              data={filteredCourses}
              searchableColumns={['courseName','courseCode']}
              selectKeysAndValues={{
                classesType: ['lecture', 'tutorial', 'lab'],
                credits: creditFilters.length ? creditFilters : ['1', '2', '3', '4'],
              }}
              bulkOptions={[
                {
                  option: "delete",
                  buttonLabel: "Delete Selected",
                  onBulkAction: handleBulkDelete
                }
              ]}
            />
          )}
        </div>
      </div>
    </PermissionGuard>
  )
}

export default CoursePage