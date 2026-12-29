"use client";

import styles from "./SearchInput.module.css";
import { MagnifierIcon } from "@/app/icons";

export type SearchInputProps = {
  value: string
  onChangeAction: (value: string) => void
  placeholder?: string
}

export default function SearchInput({ value, onChangeAction, placeholder }: SearchInputProps) {
  return (
    <div className={styles.searchInput}>
      <input type="text" placeholder={placeholder}
             value={value} onChange={e => onChangeAction(e.target.value)}/>
      {MagnifierIcon}
    </div>
  );
}
