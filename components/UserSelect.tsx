"use client";

import styles from "./UserSelect.module.css";
import { PublicUser } from "@/app/api";
import {
  ChangeEventHandler,
  EventHandler,
  KeyboardEventHandler,
  ReactNode,
  startTransition,
  SyntheticEvent,
  useDeferredValue,
  useEffect,
  useRef,
  useState,
} from "react";
import { ChevronIcon } from "@/app/icons";
import { createPortal } from "react-dom";

export type SelectablePublicUser = PublicUser & { forced?: boolean }

export type UserSelectProps = {
  onSearchAction: (query: string) => Promise<SelectablePublicUser[]>,
  selectedUsers: PublicUser[],
  setSelectedUsersAction: (users: PublicUser[]) => void,
}

export default function UserSelect({ onSearchAction, selectedUsers, setSelectedUsersAction }: UserSelectProps) {
  const [expanded, setExpanded] = useState(false);

  const [queriedUsers, setQueriedUsers] = useState<SelectablePublicUser[]>([]);

  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);

  const [delayedChevronFlip, setDelayedChevronFlip] = useState(false);

  useEffect(() => {
    startTransition(async () => {
      /* TODO debounce au lieu de juste utiliser useDeferredValue ? */
      if (deferredQuery.length >= 2) {
        const results = await onSearchAction(deferredQuery);
        setQueriedUsers(results);
        console.log(results);
      }
    });
  }, [deferredQuery]);

  const onEscapeDown: KeyboardEventHandler = e => {
    if (e.key === "Escape" && expanded) {
      e.preventDefault();
      setExpanded(false);
    }
  };

  const searchFieldRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (expanded) {
      searchFieldRef.current?.focus();
    }
  }, [expanded]);

  useEffect(() => {
    setDelayedChevronFlip(expanded);
  }, [expanded]);

  const dropdownRef = useRef<HTMLDialogElement>(null);

  const onContributorChange: ChangeEventHandler<HTMLInputElement> = e => {
    if (e.target.checked) {
      if (!selectedUsers.find(u => u.email === e.target.value)) {
        const user = queriedUsers.find(u => u.email === e.target.value);
        if (user) {
          setSelectedUsersAction([...selectedUsers, user]);
        }
      }
    } else {
      const index = selectedUsers.findIndex(u => u.email === e.target.value);
      setSelectedUsersAction(selectedUsers.toSpliced(index, 1));
    }
  };

  const onDropdownClose: EventHandler<SyntheticEvent> = e => {
    e.stopPropagation();
    setExpanded(false);
  };

  const onSearchInputKeyDown: KeyboardEventHandler = e => {
    if (e.key === "Escape" && query.length > 0) {
      e.stopPropagation();
      e.preventDefault();
      setQuery("");
    }
  };

  const displayedUsers: SelectablePublicUser[] = deferredQuery.length === 0 ? selectedUsers : queriedUsers;
  let searchResults: ReactNode;
  if (displayedUsers.length === 0) {
    searchResults = <p className={styles.searchResults}>{deferredQuery.length < 2 ? "Aucun contributeur" : "Aucun utilisateur trouvé"}</p>;
  } else {
    searchResults = <ul className={styles.searchResults}>{displayedUsers.map(user => (
      <li key={user.id}>
        <label>
          <input type="checkbox" value={user.email} disabled={user.forced !== undefined}
                 checked={user.forced ?? !!selectedUsers.find(u => u.email === user.email)} onChange={onContributorChange}/>
          {user.name}
        </label>
      </li>
    ))}</ul>;
  }

  const dropdown = createPortal((
    <dialog ref={dropdownRef} closedby="any" onClose={onDropdownClose} aria-expanded={expanded}
            className={styles.dropdown + " " + (expanded ? styles.expanded : "")}
            style={{ display: expanded ? undefined : "none" }}>
      <div className={styles.searchField}>
        <input className={styles.searchInput} ref={searchFieldRef} onKeyDown={onSearchInputKeyDown}
               type="text" placeholder="Rechercher un utilisateur"
               value={query} onChange={e => setQuery(e.target.value)}/>
        <div className={styles.dropdownChevron + " " + (delayedChevronFlip ? styles.flipped : "")}>{ChevronIcon}</div>
      </div>
      {searchResults}
    </dialog>
  ), document.body);

  useEffect(() => {
    if (expanded) {
      dropdownRef.current?.showModal();
    } else {
      dropdownRef.current?.close();
    }
  }, [expanded]);

  return (
    <div onKeyDown={onEscapeDown}>
      <button className={styles.headerButton} type="button" aria-expanded={expanded} onClick={e => {
        e.stopPropagation();
        e.preventDefault();
        setExpanded(!expanded);
      }}>
        {selectedUsers.length === 0 ? "Choisir un ou plusieurs collaborateurs" : `${selectedUsers.length} collaborateurs`}
        <div className={styles.dropdownChevron + " " + (delayedChevronFlip ? styles.flipped : "")}>{ChevronIcon}</div>
      </button>
      {dropdown}
    </div>
  );
}
