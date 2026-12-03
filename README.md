# context-band

Claude Code 입력창 위에 컨텍스트 사용량을 보여 주는 mod.

`██████░░░░░░░░░░░░░░ 30% context (304k/1000k)  Hide`

- 매 턴이 끝날 때 사용량 갱신
- 70% 이상이면 경고색과 「새 세션 권장」 안내, 처음 넘을 때 알림 1회
- `/ctx` 입력으로 현재 값 출력, 숨긴 띠 다시 표시

## 설치

터미널 Claude Code 입력창에서:

```
/plugin install context-band --marketplace yzyyzyooo/claude-context-band
```

`Add marketplace?` 에 `y`, 범위는 user 그대로 Enter.

셸에서:

```
claude plugin install context-band --marketplace yzyyzyooo/claude-context-band
```

데스크톱 앱(`/plugin` 이 안 되는 곳): 입력창 옆 + → Plugins → Add marketplace 에 `yzyyzyooo/claude-context-band` → Add plugin.

설치 뒤 첫 답변이 끝나면 띠 표시.
