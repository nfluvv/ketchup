"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"

import { UsersPagination } from "./UsersPagination"

import {
  useAdminUsersQuery,
} from "../api/use-admin-users-query"

import { AdminUsersTable } from "./AdminUsersTable"
import { AdminUsersToolbar } from "./AdminUsersToolbar"

type AdminUsersProps = {
  initialQuery: string
  initialPage: number
}

export function AdminUsers({
  initialQuery,
  initialPage,
}: AdminUsersProps) {
  const t = useTranslations("adminUsers")

  const [query, setQuery] = useState(initialQuery)
  const [page, setPage] = useState(initialPage)

  const { data, isPending, isError } = useAdminUsersQuery(query, page)

  const handleSearch = (value: string) => {
    setQuery(value)
    setPage(1)
  }

  if (isError) {
    return <p className="text-sm text-destructive">{t("loadError")}</p>
  }

  return (
    <div className="space-y-4">
      <AdminUsersToolbar
        query={query}
        total={data?.total}
        onSearch={handleSearch}
      />

      <AdminUsersTable
        users={data?.users ?? []}
        isPending={isPending}
      />

      {data && (
        <UsersPagination
          page={page}
          totalPages={data.totalPages}
          onPageChange={setPage}
        />
      )}
    </div>
  )
}
