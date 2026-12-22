'use client'

import * as React from 'react'
export function useBoolean(initialValue = false) {
  const [value, setValue] = React.useState(initialValue)
  const setTrue = React.useCallback(() => setValue(true), [])
  const setFalse = React.useCallback(() => setValue(false), [])
  const toggle = React.useCallback(() => setValue((previous) => !previous), [])

  return { value, setValue, setTrue, setFalse, toggle }
}
