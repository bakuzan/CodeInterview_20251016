import { useReducer, useState } from 'react';

import generateId from './utils/generateId';

import './App.css';

type AppAction =
  | {
      type: 'SET_ACTIVE_TEXT';
      text: string;
    }
  | { type: 'STATUS_FILTER'; status: null | boolean }
  | {
      type: 'ADD';
    }
  | {
      type: 'TOGGLE_COMPLETE';
      todoId: string;
    }
  | {
      type: 'DELETE';
      todoId: string;
    };

interface Todo {
  id: string;
  text: string;
  isComplete: boolean;
}

interface AppState {
  activeText: string;
  statusFilter: null | boolean;
  todos: Todo[];
}

function reducer(state: AppState, action: AppAction) {
  switch (action.type) {
    case 'SET_ACTIVE_TEXT':
      return {
        ...state,
        activeText: action.text,
      };
    case 'STATUS_FILTER':
      return {
        ...state,
        statusFilter: action.status,
      };
    case 'ADD':
      return {
        ...state,
        activeText: '',
        todos: [
          ...state.todos,
          { id: generateId(), text: state.activeText, isComplete: false },
        ],
      };
    case 'TOGGLE_COMPLETE':
      return {
        ...state,
        todos: state.todos.map((x) =>
          x.id === action.todoId ? { ...x, isComplete: !x.isComplete } : x
        ),
      };
    case 'DELETE':
      return {
        ...state,
        todos: state.todos.filter((x) => x.id !== action.todoId),
      };
    default:
      return { ...state };
  }
}

function App() {
  // TODO source todos from a persistent storage...localStorage or DB
  const [state, dispatch] = useReducer(reducer, {
    activeText: '',
    statusFilter: null,
    todos: [],
  });
  const [searchText, setSearchText] = useState('');

  // TODO improve filter to split on space...match all?
  const todos = state.todos.filter(
    (x) =>
      (!searchText || x.text.includes(searchText)) &&
      (state.statusFilter === null || x.isComplete === state.statusFilter)
  );

  return (
    <div>
      <div>
        <form
          className="form"
          name="AddTodo"
          onSubmit={(e) => {
            e.preventDefault();
            if (state.activeText && state.activeText.trim()) {
              dispatch({ type: 'ADD' });
            }
          }}
        >
          <div className="form__inner">
            <input
              className="input"
              type="text"
              required // TODO could improve the validation!
              value={state.activeText}
              onChange={(e) =>
                dispatch({
                  type: 'SET_ACTIVE_TEXT',
                  text: e.currentTarget.value,
                })
              }
            />
            <button type="submit" title="Add" aria-label="Add">
              Add
            </button>
          </div>
        </form>
      </div>
      <hr />
      <div className="search">
        <label htmlFor="search">Search</label>
        <input
          id="search"
          className="input"
          type="search"
          autoComplete="off"
          value={searchText}
          onChange={(e) => setSearchText(e.currentTarget.value)}
        />
      </div>
      <div>
        <button
          className={state.statusFilter === null ? 'active' : ''}
          onClick={() => dispatch({ type: 'STATUS_FILTER', status: null })}
        >
          All
        </button>
        <button
          className={state.statusFilter === false ? 'active' : ''}
          onClick={() => dispatch({ type: 'STATUS_FILTER', status: false })}
        >
          Ongoing
        </button>
        <button
          className={state.statusFilter === true ? 'active' : ''}
          onClick={() => dispatch({ type: 'STATUS_FILTER', status: true })}
        >
          Complete
        </button>
      </div>
      <div>
        <ul className="list">
          {todos.map((todo) => (
            <li key={todo.id} className="list__item">
              <label className="todo">
                <input
                  id={`isComplete_${todo.id}`}
                  type="checkbox"
                  name="isComplete"
                  checked={todo.isComplete}
                  onChange={() =>
                    dispatch({ type: 'TOGGLE_COMPLETE', todoId: todo.id })
                  }
                />
                {todo.text}
              </label>
              <button
                title="Delete"
                aria-label="Delete"
                onClick={() => dispatch({ type: 'DELETE', todoId: todo.id })}
              >
                X
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default App;
