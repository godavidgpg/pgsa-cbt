import { useState, useEffect, useRef } from "react";

/* ───────── 채점 유틸 ───────── */
const norm = {
  exact: (s) => s.trim(),
  ci: (s) => s.trim().toLowerCase(),
  sql: (s) =>
    s.trim().replace(/;\s*$/, "").replace(/\s*([=,()])\s*/g, "$1")
     .replace(/\s+/g, " ").toUpperCase(),
};
const loose = (s) => s.toLowerCase().replace(/[^0-9a-z가-힣%_]/g, "");

function gradeField(user, field) {
  const mode = field.mode || "exact";
  const u = norm[mode](user || "");
  if (field.accept.some((a) => norm[mode](a) === u)) return "correct";
  if (u && field.accept.some((a) => loose(a) === loose(user)))
    return "near"; // 표기 주의
  return "wrong";
}

/* ───────── 문제 데이터 ───────── */
const Q = (set, no, title, prompt, code, fields, expl, cat) => ({
  set, no, title, prompt, code, fields, expl, cat,
});
const CAT_BY_NO = { 1: "경로", 2: "Linux", 3: "Python", 4: "Python", 5: "Python",
  6: "Java", 7: "Java", 8: "Java", 9: "SQL", 10: "SQL", 11: "SQL" };
const getCat = (q) => q.cat || CAT_BY_NO[q.no];
const CATS = ["경로", "Linux", "Python", "Java", "SQL"];

const QUESTIONS = [
  /* ── 1회 ── */
  Q(1, 1, "절대 경로 구하기",
    "현재 작업 디렉터리의 절대 경로가 다음과 같을 때, 상대 경로로 제시된 디렉터리의 절대 경로를 쓰시오.",
    ["[작업폴더]", "/home/dev/projects/app", "", "[상대 경로]", '"../../docs/api"'],
    [{ label: "절대 경로", accept: ["/home/dev/docs/api"], ph: "/부터 시작" }],
    "'..' 2개 → app, projects를 지우고 docs/api를 붙인다. 정답: /home/dev/docs/api"),
  Q(1, 2, "Linux 터미널 명령어",
    "다음 각 기능에 해당하는 Linux 터미널 명령어를 보기에서 골라 쓰시오.",
    ["[보기]", "grep  mv  mkdir  ps  kill  tar", "cat  chown  ln  df  head  touch"],
    [
      { label: "① 파일의 내용을 화면에 출력", accept: ["cat"], mode: "ci" },
      { label: "② 새로운 디렉토리를 생성", accept: ["mkdir"], mode: "ci" },
    ],
    "cat = conCATenate(내용 출력), mkdir = MaKe DIRectory. 어원으로 외우면 잊히지 않는다."),
  Q(1, 3, "Python 실행 결과 (트리 순회)",
    "다음 Python 프로그램에 대하여 실행 결과를 쓰시오.",
    ["class Node:", "    def __init__(self, key):", "        self.left=None",
     "        self.right=None", "        self.key=key", "",
     "def testFunction(root):", "    if root:", "        testFunction(root.left)",
     "        testFunction(root.right)", '        print(root.key, end="-")', "",
     "root=Node(10)", "root.left=Node(20)", "root.right=Node(30)",
     "root.left.left=Node(40)", "root.left.right=Node(50)", "", "testFunction(root)"],
    [{ label: "실행 결과", accept: ["40-50-20-30-10-"], ph: "출력 그대로" }],
    "print가 두 재귀 호출 뒤 → 후위 순회(왼→오른→자신). 40-50-20-30-10- (끝의 '-'까지!)"),
  Q(1, 4, "Python 빈칸 (dictionary 메소드)",
    "리스트 각 값의 등장 횟수를 dictionary로 반환하는 프로그램이다. ( ① )에 들어갈 메소드를 쓰시오.",
    ["def test(lst):", "    d = {}", "    for x in lst:",
     "        d[x] = d.( ① )(x, 0) + 1", "    return d"],
    [{ label: "①", accept: ["get", "get()"], mode: "ci" }],
    "괄호에 인자가 2개(x, 0) → get 확정. 키가 있으면 값을, 없으면 기본값 0을 반환한다."),
  Q(1, 5, "Python 오류 찾기·수정 결과",
    "다음 프로그램에 대하여 각 물음에 답하시오.",
    ["1  def maxval(nums):", "2      m = nums[0]", "3      for n in nums:",
     "4          if n > m:", "5              m = n", "6  return m", "7",
     "8  data = [3, 9, 2, 7]", "9  print(maxval(data))"],
    [
      { label: "① 오류가 발생하는 Line 번호", accept: ["6"] },
      { label: "② 수정 후 실행 결과", accept: ["9"] },
    ],
    "line 6의 return이 함수 밖 들여쓰기 → SyntaxError. 함수 안으로 넣으면 최댓값 9."),
  Q(1, 6, "Java 키워드 빈칸",
    "실행 결과가 20이 나오도록 ( ① )에 들어갈 키워드를 한 단어로 쓰시오.",
    ["abstract class Shape {", "    abstract int area(int w, int h);", "}", "",
     "class Rect ( ① ) Shape {", "    int area(int w, int h) {",
     "        return w * h;", "    }", "}", "",
     "public class Main {", "    public static void main(String[] args) {",
     "        Shape s = new Rect();", "        System.out.print(s.area(4, 5));",
     "    }", "}"],
    [{ label: "①", accept: ["extends"] }],
    "부모가 (abstract) class → extends. 부모가 interface였다면 implements. 약속은 지키고(implements), 재산은 물려받는다(extends)."),
  Q(1, 7, "Java 실행 결과 (equals)",
    "다음 JAVA 프로그램의 실행 결과를 쓰시오.",
    ["public class Main {", "    public static void main(String[] args) {",
     '        String t1 = new String("JAVA");', '        String t2 = new String("JAVA");',
     "        if (t1.equals(t2)) System.out.print(t1.length());",
     "        else System.out.print(t1 + t2);", "    }", "}"],
    [{ label: "실행 결과", accept: ["4"] }],
    "equals()는 내용 비교 → 참 → t1.length()인 4. ==였다면 새 객체끼리라 거짓이 된다."),
  Q(1, 8, "Java 실행 결과 (생성자 체이닝)",
    "다음 JAVA 프로그램의 실행 결과를 쓰시오.",
    ["class A {", "    A() { System.out.print('P'); }",
     "    A(int x) { this(); System.out.print(x); }", "}",
     "class B extends A {", "    B() { super(); System.out.print('Q'); }",
     "    B(int x) { this(); System.out.print(x); }", "}",
     "public class Main {", "    public static void main(String[] args) {",
     "        A a = new B(7);", "    }", "}"],
    [{ label: "실행 결과", accept: ["PQ7"] }],
    "new B(7) → this() → B() → super() → A(): P → 되돌아오며 Q → 7. 출력은 항상 조상→자손 순."),
  Q(1, 9, "SQL 와일드카드",
    "성이 김씨이면서 전체 이름이 3글자인 사람을 찾는다. ( ① )에 들어갈 와일드카드 패턴을 쓰시오.",
    ["SELECT * FROM emp WHERE name LIKE '( ① )';"],
    [{ label: "①", accept: ["김__"], ph: "_ 개수 주의" }],
    "_는 정확히 1글자. 김 + _ 2개 = 전체 3글자. 검산: 성(1) + 언더스코어 개수 = 전체 글자 수."),
  Q(1, 10, "SQL 작성 (TRUNCATE)",
    "test 테이블의 구조는 유지하면서 모든 행을 한 번에 삭제하고 저장 공간을 초기화하는 쿼리를 키워드 2개와 테이블 이름만 사용하여 쓰시오.",
    null,
    [{ label: "SQL", accept: ["TRUNCATE TABLE test"], mode: "sql", ph: "쿼리 전체 입력" }],
    "구조 유지 + 데이터 전체 삭제 = TRUNCATE TABLE test; (구조까지면 DROP, 조건 삭제면 DELETE)"),
  Q(1, 11, "SQL 수행 결과",
    "t1: (A,10)(B,4)(C,6)(D,2) / t2: (B,5)(C,1)(E,8)(F,3)일 때 결과 표의 값을 쓰시오.",
    ["SELECT COUNT(*) AS cnt, SUM(c2) AS total", "FROM t1",
     "WHERE c1 IN (SELECT c1 FROM t2);"],
    [
      { label: "cnt", accept: ["2"] },
      { label: "total", accept: ["10"] },
    ],
    "서브쿼리 = {B,C,E,F}. t1에서 있는 행 B(4), C(6) → cnt 2, total 10. 값은 FROM의 t1에서 가져온다!"),
  /* ── 2회 ── */
  Q(2, 1, "절대 경로 구하기",
    "현재 작업 디렉터리의 절대 경로가 다음과 같을 때, 상대 경로로 제시된 디렉터리의 절대 경로를 쓰시오.",
    ["[작업폴더]", "/var/www/html/shop", "", "[상대 경로]", '"../../logs/./error"'],
    [{ label: "절대 경로", accept: ["/var/www/logs/error"] }],
    "'..' 2개로 shop, html 삭제. '.'은 제자리라 무시 → /var/www/logs/error"),
  Q(2, 2, "Linux 터미널 명령어",
    "다음 각 기능에 해당하는 명령어를 보기에서 골라 쓰시오.",
    ["[보기]", "top  vi  cat  ls  pwd  echo", "ifconfig  chmod  rm  cp  cd  export"],
    [
      { label: "① 네트워크 인터페이스 설정 정보 확인", accept: ["ifconfig"], mode: "ci" },
      { label: "② 파일이나 디렉토리를 삭제", accept: ["rm"], mode: "ci" },
    ],
    "ifconfig = InterFace CONFIGuration, rm = ReMove."),
  Q(2, 3, "Python 실행 결과 (스택)",
    "다음 Python 프로그램에 대하여 실행 결과를 쓰시오.",
    ["def testFunction(s):", "    stack = []", "    for ch in s:",
     "        if ch == '(':", "            stack.append(ch)",
     "        elif ch == ')':", "            stack.pop()", "    return len(stack)",
     "", 'print(testFunction("((())(("))'],
    [{ label: "실행 결과", accept: ["3"] }],
    "( 는 push, ) 는 pop. push³ pop² push² → 스택에 3개."),
  Q(2, 4, "Python 빈칸 (dictionary 메소드)",
    "dictionary의 value 중 최댓값을 반환하는 프로그램이다. ( ① )에 들어갈 메소드를 쓰시오.",
    ["def test(dict):", "    return max(dict.( ① )())"],
    [{ label: "①", accept: ["values", "values()"], mode: "ci" }],
    "값을 계산(max) → values. 쌍이 필요하면 items, 키만이면 keys."),
  Q(2, 5, "Python 오류 찾기·수정 결과",
    "다음 프로그램에 대하여 각 물음에 답하시오.",
    ["1  def count_vowels(s):", "2      cnt = 0", "3      for ch in s:",
     "4          if ch in 'aeiou'", "5              cnt += 1", "6      return cnt",
     "7", '8  print(count_vowels("programming"))'],
    [
      { label: "① 오류가 발생하는 Line 번호", accept: ["4"] },
      { label: "② 수정 후 실행 결과", accept: ["3"] },
    ],
    "line 4 if문 끝 콜론(:) 누락. 수정 후 programming의 모음 o, a, i → 3."),
  Q(2, 6, "Java 키워드 빈칸",
    "실행 결과가 3이 나오도록 ( ① )에 들어갈 키워드를 한 단어로 쓰시오.",
    ["class Counter {", "    ( ① ) int count = 0;", "    Counter() { count++; }", "}",
     "", "public class Main {", "    public static void main(String[] args) {",
     "        new Counter(); new Counter(); new Counter();",
     "        System.out.print(Counter.count);", "    }", "}"],
    [{ label: "①", accept: ["static"] }],
    "클래스이름.멤버 접근 + 인스턴스끼리 값 공유 = static(공용 칠판). 생성자 3회 → 3."),
  Q(2, 7, "Java 실행 결과 (배열·반복문)",
    "다음 JAVA 프로그램의 실행 결과를 쓰시오.",
    ["public class Main {", "    public static void main(String[] args) {",
     "        int[] arr = {2, 5, 1, 8, 4};", "        int s = 0;",
     "        for (int i = 0; i < arr.length; i += 2) {", "            s += arr[i];",
     "        }", "        System.out.print(s);", "    }", "}"],
    [{ label: "실행 결과", accept: ["7"] }],
    "i = 0, 2, 4 → arr[0]+arr[2]+arr[4] = 2+1+4 = 7. 증가식 i += 2를 놓치지 말 것."),
  Q(2, 8, "Java 실행 결과 (오버라이딩)",
    "다음 JAVA 프로그램의 실행 결과를 쓰시오.",
    ["class Animal {", "    void sound() { System.out.print('A'); }", "}",
     "class Dog extends Animal {", "    void sound() { System.out.print('D'); }",
     "    void bark() { System.out.print('B'); }", "}",
     "public class Main {", "    public static void main(String[] args) {",
     "        Animal a = new Dog();", "        a.sound();",
     "        ((Dog)a).bark();", "    }", "}"],
    [{ label: "실행 결과", accept: ["DB"] }],
    "실행되는 건 선언 타입이 아니라 실제 객체(Dog)의 메소드 → D. 다운캐스팅 후 bark → B."),
  Q(2, 9, "SQL 와일드카드",
    "email에 문자열 'kr'이 어느 위치에든 포함된 회원을 찾는다. ( ① )에 들어갈 패턴을 쓰시오.",
    ["SELECT * FROM member WHERE email LIKE '( ① )';"],
    [{ label: "①", accept: ["%kr%"], mode: "ci" }],
    "%는 0글자 이상 고무줄. 어디든 포함 = 앞뒤 모두 % → %kr%"),
  Q(2, 10, "SQL 작성 (ALTER)",
    "emp 테이블에 나이를 저장하는 age 컬럼(INT)을 추가하는 쿼리를 쓰시오.",
    null,
    [{ label: "SQL", accept: ["ALTER TABLE emp ADD age INT", "ALTER TABLE emp ADD COLUMN age INT"], mode: "sql", ph: "쿼리 전체 입력" }],
    "컬럼 추가 = ALTER TABLE emp ADD age INT; (삭제는 DROP COLUMN, 변경은 MODIFY)"),
  Q(2, 11, "SQL 수행 결과 (조인)",
    "t1: (A,3)(B,7)(C,2) / t2: (A,4)(B,1)(D,9)일 때 결과 표를 채우시오. (행은 c1 오름차순)",
    ["SELECT t1.c1, t1.c2 + t2.c2 AS ans", "FROM t1, t2",
     "WHERE t1.c1 = t2.c1", "ORDER BY t1.c1;"],
    [
      { label: "1행 c1", accept: ["A"], mode: "ci" },
      { label: "1행 ans", accept: ["7"] },
      { label: "2행 c1", accept: ["B"], mode: "ci" },
      { label: "2행 ans", accept: ["8"] },
    ],
    "양쪽에 다 있는 A, B만 조인: A(3+4=7), B(7+1=8). C·D는 짝이 없어 제외."),
  /* ── 3회: 기초 워밍업 ── */
  Q(3, 1, "절대 경로 (기초)",
    "현재 작업 디렉터리가 다음과 같을 때, 상대 경로가 가리키는 절대 경로를 쓰시오.",
    ["[작업폴더]", "/home/user/docs", "", "[상대 경로]", '"../pictures"'],
    [{ label: "절대 경로", accept: ["/home/user/pictures"] }],
    "'..' 1개 → docs만 지우고 pictures를 붙인다. 가장 기본 형태부터 손에 익히자."),
  Q(3, 2, "Linux 명령어 (기초)",
    "다음 각 기능에 해당하는 명령어를 보기에서 골라 쓰시오.",
    ["[보기]", "top  vi  cat  ls  pwd  echo", "ifconfig  chmod  rm  cp  cd  export"],
    [
      { label: "① 다른 디렉토리로 이동", accept: ["cd"], mode: "ci" },
      { label: "② 파일과 디렉토리 목록을 표시", accept: ["ls"], mode: "ci" },
    ],
    "cd = Change Directory, ls = LiSt. 가장 자주 쓰는 두 명령어."),
  Q(3, 3, "Python 실행 결과 (리스트 인덱스)",
    "다음 Python 프로그램에 대하여 실행 결과를 쓰시오.",
    ["a = [1, 2, 3, 4]", "print(a[1] + a[-1])"],
    [{ label: "실행 결과", accept: ["6"] }],
    "인덱스는 0부터: a[1]=2. 음수 인덱스는 뒤에서부터: a[-1]=4. 2+4=6."),
  Q(3, 4, "Python 빈칸 (리스트 메소드)",
    "리스트 끝에 값 x를 추가한 뒤 반환하는 프로그램이다. ( ① )에 들어갈 메소드를 쓰시오.",
    ["def test(lst, x):", "    lst.( ① )(x)", "    return lst"],
    [{ label: "①", accept: ["append", "append()"], mode: "ci" }],
    "끝에 추가 = append. (정렬 sort, 개수 count, 위치 index도 함께 기억)"),
  Q(3, 5, "Python 오류 찾기 (기초)",
    "숫자의 절반을 출력하려는 프로그램이다. 각 물음에 답하시오.",
    ["1  def half(n):", "2      return n / 2", "3", "4  print(harf(10))"],
    [
      { label: "① 오류가 발생하는 Line 번호", accept: ["4"] },
      { label: "② 수정 후 실행 결과", accept: ["5.0"] },
    ],
    "line 4의 harf는 정의된 적 없는 이름(NameError). 수정 후 10/2 = 5.0 — 파이썬의 /는 항상 소수(float)를 만든다! 5가 아니라 5.0."),
  Q(3, 6, "Java 키워드 (interface)",
    "실행 결과가 '안녕'이 나오도록 ( ① )에 들어갈 키워드를 한 단어로 쓰시오.",
    ["interface Greet {", "    void hello();", "}", "",
     "class Kor ( ① ) Greet {", "    public void hello() {",
     '        System.out.print("안녕");', "    }", "}", "",
     "public class Main {", "    public static void main(String[] args) {",
     "        Greet g = new Kor();", "        g.hello();", "    }", "}"],
    [{ label: "①", accept: ["implements"] }],
    "부모가 interface → implements(약속을 지킨다). class였다면 extends."),
  Q(3, 7, "Java 실행 결과 (나눗셈·나머지)",
    "다음 JAVA 프로그램의 실행 결과를 쓰시오.",
    ["public class Main {", "    public static void main(String[] args) {",
     "        int a = 7, b = 2;", "        System.out.print(a / b);",
     "        System.out.print(a % b);", "    }", "}"],
    [{ label: "실행 결과", accept: ["31"] }],
    "int끼리의 /는 몫만(7/2=3), %는 나머지(1). 이어 붙어 31. 파이썬과 달리 자바 int 나눗셈은 소수점을 버린다!"),
  Q(3, 8, "Java 실행 결과 (기본 상속)",
    "다음 JAVA 프로그램의 실행 결과를 쓰시오.",
    ["class P {", '    P() { System.out.print("P"); }', "}",
     "class C extends P {", '    C() { System.out.print("C"); }', "}",
     "public class Main {", "    public static void main(String[] args) {",
     "        new C();", "    }", "}"],
    [{ label: "실행 결과", accept: ["PC"] }],
    "자식 생성자 첫 줄엔 super()가 숨어 있다 → 부모 P 먼저, 그다음 C. 항상 조상→자손."),
  Q(3, 9, "SQL 와일드카드 (기초)",
    "성이 '이'씨인 사람(글자 수 무관)을 모두 찾는다. ( ① )에 들어갈 패턴을 쓰시오.",
    ["SELECT * FROM emp WHERE name LIKE '( ① )';"],
    [{ label: "①", accept: ["이%"] }],
    "글자 수 제한이 없으면 고무줄 % 하나면 끝: 이%"),
  Q(3, 10, "SQL 작성 (DELETE)",
    "emp 테이블에서 dept가 'HR'인 행만 삭제하는 SQL 쿼리를 쓰시오.",
    null,
    [{ label: "SQL", accept: ["DELETE FROM emp WHERE dept = 'HR'"], mode: "sql", ph: "쿼리 전체 입력" }],
    "조건 삭제 = DELETE FROM emp WHERE dept = 'HR'; 문자열엔 작은따옴표. (전체·구조는 TRUNCATE/DROP)"),
  Q(3, 11, "SQL 수행 결과 (MAX)",
    "t1: (A,5)(B,3)(C,8)일 때 결과 표의 값을 쓰시오.",
    ["SELECT MAX(c2) AS m", "FROM t1;"],
    [{ label: "m", accept: ["8"] }],
    "MAX는 최댓값 하나. 결과 컬럼 이름은 AS 별칭인 m."),
  /* ── 4회: 심화·낚시 (26년 1회 실전 경향 반영) ── */
  Q(4, 1, "절대 경로 (낚시 주의)",
    "현재 작업 디렉터리가 다음과 같을 때, 상대 경로가 가리키는 절대 경로를 쓰시오.",
    ["[작업폴더]", "/opt/app/bin", "", "[상대 경로]", '"./conf/../data"'],
    [{ label: "절대 경로", accept: ["/opt/app/bin/data"] }],
    "'.'은 제자리 → bin에서 conf로 들어갔다가 '..'로 다시 bin으로 → data. 결국 /opt/app/bin/data. 중간의 ..은 직전에 들어간 폴더를 취소한다."),
  Q(4, 2, "Linux 명령어 (심화)",
    "다음 각 기능에 해당하는 명령어를 보기에서 골라 쓰시오.",
    ["[보기]", "top  vi  cat  ls  pwd  echo", "ifconfig  chmod  rm  cp  cd  export"],
    [
      { label: "① 환경 변수를 설정하여 내보냄", accept: ["export"], mode: "ci" },
      { label: "② 터미널에서 텍스트 편집기를 실행", accept: ["vi"], mode: "ci" },
    ],
    "export = 환경 변수 설정, vi = 리눅스 대표 텍스트 편집기. 자주 안 쓰는 보기가 답인 문제도 나온다."),
  Q(4, 3, "Python 실행 결과 (재귀+반복 결합)",
    "다음 Python 프로그램에 대하여 실행 결과를 쓰시오.",
    ["def f(n):", "    if n <= 1:", "        return 1", "    s = 0",
     "    for i in range(n):", "        s += i", "    return s + f(n - 1)",
     "", "print(f(3))"],
    [{ label: "실행 결과", accept: ["5"] }],
    "f(3): s=0+1+2=3 → 3+f(2). f(2): s=0+1=1 → 1+f(1). f(1)=1. 합계 3+1+1=5. 재귀 안에 반복문이 있으면 각 호출을 표로 분리해 추적하라."),
  Q(4, 4, "Python 빈칸 (문자열 메소드)",
    "쉼표로 구분된 문자열을 리스트로 나눠 20을 출력하는 프로그램이다. ( ① )에 들어갈 메소드를 쓰시오.",
    ['data = "10,20,30"', 'nums = data.( ① )(",")', "print(nums[1])"],
    [{ label: "①", accept: ["split", "split()"], mode: "ci" }],
    "구분자로 쪼개기 = split. 반대로 합치기는 ','.join(리스트). 결과는 ['10','20','30']의 [1]인 '20'."),
  Q(4, 5, "Python 오류 찾기 (실행 오류)",
    "리스트의 모든 요소 합을 출력하려는 프로그램이다. 각 물음에 답하시오.",
    ["1  nums = [5, 10, 15]", "2  total = 0", "3  for i in range(1, 4):",
     "4      total += nums[i]", "5  print(total)"],
    [
      { label: "① 오류가 발생하는 Line 번호", accept: ["4"] },
      { label: "② 수정 후 실행 결과", accept: ["30"] },
    ],
    "range(1,4)는 1,2,3 — i=3에서 nums[3]은 없으므로 line 4에서 IndexError. 문법이 멀쩡해도 실행 중 죽는 오류가 있다! range(3)으로 고치면 5+10+15=30."),
  Q(4, 6, "Java 키워드 (final)",
    "SPEED가 값을 변경할 수 없는 상수가 되도록 ( ① )에 들어갈 키워드를 한 단어로 쓰시오. (실행 결과 30)",
    ["public class Main {", "    ( ① ) static int SPEED = 10;",
     "    public static void main(String[] args) {",
     "        System.out.print(SPEED * 3);", "    }", "}"],
    [{ label: "①", accept: ["final"] }],
    "변경 금지 = final. extends/implements/static만 나오는 게 아니다 — abstract, final, super, this까지 세트로."),
  Q(4, 7, "Java 실행 결과 (리터럴 == 낚시)",
    "다음 JAVA 프로그램의 실행 결과를 쓰시오.",
    ["public class Main {", "    public static void main(String[] args) {",
     '        String t1 = "ASDF";', '        String t2 = "ASDF";',
     '        if (t1 == t2) System.out.print("same");',
     '        else System.out.print("diff");', "    }", "}"],
    [{ label: "실행 결과", accept: ["same"] }],
    "낚시! new 없이 만든 리터럴은 자바가 '상수 풀'에 하나만 두고 공유 → 같은 주소라 == 도 참 → same. new String이면 diff였다. 예시문제의 반전 버전."),
  Q(4, 8, "Java 실행 결과 (super(인자) 낚시)",
    "다음 JAVA 프로그램의 실행 결과를 쓰시오.",
    ["class Test1 {", "    Test1() { System.out.print('A'); }",
     "    Test1(int x) { System.out.print(x); }", "}",
     "class Test2 extends Test1 {", "    Test2() {",
     "        super(5);", "        System.out.print('B');", "    }", "}",
     "public class Main {", "    public static void main(String[] args) {",
     "        new Test2();", "    }", "}"],
    [{ label: "실행 결과", accept: ["5B"] }],
    "낚시! super(5)는 부모의 int 생성자를 콕 집어 부른다 → 기본 생성자 A는 실행되지 않는다. 5 → B. super()와 super(인자)를 구분하라."),
  Q(4, 9, "SQL 와일드카드 (위치 지정)",
    "이름의 두 번째 글자가 '민'인 사람을 모두 찾는다. ( ① )에 들어갈 패턴을 쓰시오.",
    ["SELECT * FROM emp WHERE name LIKE '( ① )';"],
    [{ label: "①", accept: ["_민%"] }],
    "첫 글자는 아무거나 1개(_), 둘째는 민, 뒤는 자유(%) → _민%"),
  Q(4, 10, "SQL 괄호 채우기 (GROUP BY)",
    "부서(dept)별 인원수를 구하는 쿼리이다. ( ① )에 들어갈 키워드를 한 단어로 쓰시오.",
    ["SELECT dept, COUNT(*)", "FROM emp", "( ① ) BY dept;"],
    [{ label: "①", accept: ["GROUP"], mode: "ci" }],
    "'~별'이 보이면 GROUP BY. 정렬은 ORDER BY, 그룹 조건은 HAVING — BY 앞 단어 3형제를 구분하라."),
  Q(4, 11, "SQL 수행 결과 (GROUP BY 집계)",
    "t1: (A,IT,3)(B,IT,5)(C,HR,2)(D,HR,6)(E,IT,1) — 컬럼은 c1, dept, c2. 결과 표를 채우시오. (행은 dept 오름차순)",
    ["SELECT dept, SUM(c2) AS s", "FROM t1", "GROUP BY dept", "ORDER BY dept;"],
    [
      { label: "1행 dept", accept: ["HR"], mode: "ci" },
      { label: "1행 s", accept: ["8"] },
      { label: "2행 dept", accept: ["IT"], mode: "ci" },
      { label: "2행 s", accept: ["9"] },
    ],
    "dept로 묶어 합산: HR = 2+6 = 8, IT = 3+5+1 = 9. ORDER BY dept 오름차순이라 H가 I보다 먼저."),
  /* ── 5회: Python·Java 문법 집중 드릴 ── */
  Q(5, 1, "Python 문자열 슬라이싱",
    "다음 Python 프로그램에 대하여 실행 결과를 쓰시오.",
    ['s = "PROGRAMMING"', "print(s[3:7])"],
    [{ label: "실행 결과", accept: ["GRAM"] }],
    "인덱스는 0부터, [시작:끝]에서 끝은 포함 안 됨. s[3]~s[6] = G,R,A,M → GRAM.", "Python"),
  Q(5, 2, "Python 산술 연산자",
    "다음 Python 프로그램에 대하여 실행 결과를 쓰시오.",
    ["print(7 // 2, 7 % 2, 2 ** 3)"],
    [{ label: "실행 결과 (공백 포함 그대로)", accept: ["3 1 8"] }],
    "// 몫(3), % 나머지(1), ** 거듭제곱(8). print에 쉼표로 넘기면 공백 한 칸으로 구분되어 출력.", "Python"),
  Q(5, 3, "Python while 반복",
    "다음 Python 프로그램에 대하여 실행 결과를 쓰시오.",
    ["i = 1", "s = 0", "while i <= 5:", "    s += i", "    i += 2", "print(s)"],
    [{ label: "실행 결과", accept: ["9"] }],
    "i = 1, 3, 5일 때 s에 더해짐 → 1+3+5 = 9. 반복문은 i | s 두 칸짜리 표를 그리며 추적.", "Python"),
  Q(5, 4, "Python 형변환·문자열 곱 (낚시)",
    "다음 Python 프로그램의 각 줄 실행 결과를 쓰시오.",
    ['a = "3"', "b = 5", "print(int(a) + b)", "print(a * 2)"],
    [
      { label: "① 첫 번째 print 결과", accept: ["8"] },
      { label: "② 두 번째 print 결과", accept: ["33"] },
    ],
    "int('3')+5 = 8. 그러나 a는 문자열이라 a*2는 '3'을 2번 반복한 '33'! 숫자 곱이 아니다.", "Python"),
  Q(5, 5, "Python 리스트 컴프리헨션",
    "다음 Python 프로그램에 대하여 실행 결과를 쓰시오. (대괄호·쉼표·공백까지 출력 그대로)",
    ["r = [x * 2 for x in range(5) if x % 2 == 0]", "print(r)"],
    [{ label: "실행 결과", accept: ["[0, 4, 8]"] }],
    "range(5) 중 짝수 x = 0, 2, 4 → 각각 ×2 → [0, 4, 8]. 리스트 출력은 쉼표 뒤 공백까지 그대로 적어야 한다.", "Python"),
  Q(5, 6, "Java 증감 연산자 (전위/후위)",
    "다음 JAVA 프로그램에 대하여 실행 결과를 쓰시오.",
    ["public class Main {", "    public static void main(String[] args) {",
     "        int a = 5;", "        int b = a++;", "        int c = ++a;",
     '        System.out.print(a + "," + b + "," + c);', "    }", "}"],
    [{ label: "실행 결과", accept: ["7,5,7"] }],
    "a++는 '먼저 주고 나중에 증가' → b=5, a=6. ++a는 '먼저 증가' → a=7, c=7. 출력 7,5,7.", "Java"),
  Q(5, 7, "Java 삼항 연산자",
    "다음 JAVA 프로그램에 대하여 실행 결과를 쓰시오.",
    ["public class Main {", "    public static void main(String[] args) {",
     "        int score = 85;",
     '        String r = (score >= 90) ? "A" : (score >= 80) ? "B" : "C";',
     "        System.out.print(r);", "    }", "}"],
    [{ label: "실행 결과", accept: ["B"] }],
    "조건 ? 참 : 거짓. 85는 90 미만 → 다음 조건 80 이상 → B. 삼항이 겹치면 왼쪽부터 차례로 판정.", "Java"),
  Q(5, 8, "Java 형변환 (버림 낚시)",
    "다음 JAVA 프로그램에 대하여 실행 결과를 쓰시오.",
    ["public class Main {", "    public static void main(String[] args) {",
     "        double d = 3.9;", "        int n = (int) d;",
     "        System.out.print(n + 1);", "    }", "}"],
    [{ label: "실행 결과", accept: ["4"] }],
    "(int) 캐스팅은 반올림이 아니라 소수점 버림 → 3. 3+1 = 4. 3.9라서 4로 반올림된다고 착각하면 낚인다.", "Java"),
  Q(5, 9, "Java switch (fall-through 낚시)",
    "다음 JAVA 프로그램에 대하여 실행 결과를 쓰시오.",
    ["public class Main {", "    public static void main(String[] args) {",
     "        int n = 2;", "        switch (n) {",
     '            case 1: System.out.print("A");',
     '            case 2: System.out.print("B");',
     '            case 3: System.out.print("C"); break;',
     '            default: System.out.print("D");', "        }", "    }", "}"],
    [{ label: "실행 결과", accept: ["BC"] }],
    "case 2로 진입한 뒤 break가 없으면 아래 case로 계속 흘러내린다(fall-through) → B, C 출력 후 break. 답 BC.", "Java"),
  Q(5, 10, "Python 2차원 리스트",
    "다음 Python 프로그램에 대하여 실행 결과를 쓰시오.",
    ["m = [[1, 2], [3, 4], [5, 6]]", "print(m[1][0] + m[2][1])"],
    [{ label: "실행 결과", accept: ["9"] }],
    "m[1] = [3,4]의 [0] = 3. m[2] = [5,6]의 [1] = 6. 3+6 = 9. [행][열] 순서.", "Python"),
  Q(5, 11, "Java 문자열 메소드",
    "다음 JAVA 프로그램에 대하여 실행 결과를 쓰시오.",
    ["public class Main {", "    public static void main(String[] args) {",
     '        String s = "HelloWorld";',
     "        System.out.print(s.substring(5));",
     "        System.out.print(s.length());", "    }", "}"],
    [{ label: "실행 결과", accept: ["World10"] }],
    "substring(5)는 인덱스 5부터 끝까지 → World. length()는 10. 이어 붙어 World10.", "Java"),
  /* ── 6회: Linux·SQL 집중 드릴 ── */
  Q(6, 1, "Linux 권한 숫자 (chmod)",
    "소유자에게 읽기·쓰기·실행(rwx), 그룹과 기타 사용자에게 읽기·실행(r-x) 권한을 부여하는 chmod의 숫자 모드를 쓰시오.",
    ["chmod ( ① ) file.sh"],
    [{ label: "①", accept: ["755"] }],
    "r=4, w=2, x=1의 합. rwx = 7, r-x = 5 → 755. (rw- = 6, 자주 나오는 조합: 755, 644, 777)", "Linux"),
  Q(6, 2, "Linux 리다이렉션",
    "명령 실행 결과를 파일에 저장하는 기호에 대하여 각 물음에 답하시오.",
    ["ls ( ① ) list.txt      # 파일 내용을 덮어쓰며 저장",
     "ls ( ② ) list.txt      # 기존 내용 뒤에 이어붙여 저장"],
    [
      { label: "① 덮어쓰기 저장 기호", accept: [">"] },
      { label: "② 이어붙이기 저장 기호", accept: [">>"] },
    ],
    "> 는 덮어쓰기, >> 는 append(이어붙이기). 화살표가 두 개면 '뒤에 계속 쌓는다'로 기억.", "Linux"),
  Q(6, 3, "Linux 파이프",
    "ls 명령의 출력 결과 중 'txt'가 포함된 줄만 표시하려 한다. ( ① )에 들어갈 기호를 쓰시오.",
    ["ls ( ① ) grep txt"],
    [{ label: "①", accept: ["|"] }],
    "| (파이프)는 왼쪽 명령의 출력을 오른쪽 명령의 입력으로 전달한다. '출력을 넘겨서 이어 처리'가 보이면 파이프.", "Linux"),
  Q(6, 4, "SQL 정렬 (DESC)",
    "c2가 큰 값부터(내림차순) 정렬하려 한다. ( ① )에 들어갈 키워드를 쓰시오.",
    ["SELECT * FROM t1", "ORDER BY c2 ( ① );"],
    [{ label: "①", accept: ["DESC"], mode: "ci" }],
    "내림차순 = DESC(descending), 오름차순 = ASC(기본값이라 생략 가능). '큰 것부터'가 보이면 DESC.", "SQL"),
  Q(6, 5, "SQL 행 추가 (INSERT)",
    "emp 테이블에 name이 '김철수', dept가 'IT'인 행을 추가하는 SQL 쿼리를 쓰시오.",
    null,
    [{ label: "SQL", accept: ["INSERT INTO emp (name, dept) VALUES ('김철수', 'IT')"], mode: "sql", ph: "쿼리 전체 입력" }],
    "INSERT INTO 테이블 (컬럼 목록) VALUES (값 목록); 컬럼과 값의 순서·개수가 짝을 이뤄야 한다.", "SQL"),
  Q(6, 6, "SQL 값 변경 (UPDATE)",
    "emp 테이블에서 name이 '박영희'인 행의 dept를 'HR'로 변경하는 SQL 쿼리를 쓰시오.",
    null,
    [{ label: "SQL", accept: ["UPDATE emp SET dept = 'HR' WHERE name = '박영희'"], mode: "sql", ph: "쿼리 전체 입력" }],
    "UPDATE 테이블 SET 컬럼 = 값 WHERE 조건; WHERE를 빼면 전체 행이 바뀌는 대형 사고 — 시험에서도 WHERE 누락은 오답.", "SQL"),
  Q(6, 7, "SQL 중복 제거 (DISTINCT)",
    "emp 테이블의 부서 목록을 중복 없이 조회하려 한다. ( ① )에 들어갈 키워드를 쓰시오.",
    ["SELECT ( ① ) dept FROM emp;"],
    [{ label: "①", accept: ["DISTINCT"], mode: "ci" }],
    "'중복 없이/한 번씩만'이 보이면 DISTINCT. SELECT 바로 뒤에 붙는다.", "SQL"),
  Q(6, 8, "SQL 그룹 조건 (HAVING)",
    "부서별 인원이 3명 이상인 부서만 조회하려 한다. ( ① )에 들어갈 키워드를 쓰시오.",
    ["SELECT dept, COUNT(*)", "FROM emp", "GROUP BY dept",
     "( ① ) COUNT(*) >= 3;"],
    [{ label: "①", accept: ["HAVING"], mode: "ci" }],
    "그룹(집계 결과)에 대한 조건은 HAVING, 행 하나하나에 대한 조건은 WHERE. GROUP BY 뒤에 붙으면 HAVING.", "SQL"),
  Q(6, 9, "SQL 기본키 (PRIMARY KEY)",
    "id 컬럼을 기본키로 지정하려 한다. ( ① )에 들어갈 키워드를 쓰시오.",
    ["CREATE TABLE emp (", "    id INT ( ① ) KEY,", "    name VARCHAR(20)", ");"],
    [{ label: "①", accept: ["PRIMARY"], mode: "ci" }],
    "기본키 = PRIMARY KEY(중복 불가 + NULL 불가). 다른 테이블을 참조하면 FOREIGN KEY.", "SQL"),
  Q(6, 10, "SQL 수행 결과 (내림차순 정렬)",
    "t1: (A,4)(B,9)(C,2)일 때 결과의 c1이 나오는 순서를 쓰시오.",
    ["SELECT c1 FROM t1", "ORDER BY c2 DESC;"],
    [
      { label: "1행", accept: ["B"], mode: "ci" },
      { label: "2행", accept: ["A"], mode: "ci" },
      { label: "3행", accept: ["C"], mode: "ci" },
    ],
    "c2 큰 순서: 9(B) → 4(A) → 2(C). 정렬 기준 컬럼(c2)과 출력 컬럼(c1)이 다를 수 있다는 점에 주의.", "SQL"),
  Q(6, 11, "SQL 수행 결과 (AVG + WHERE)",
    "t1: (A,IT,4)(B,HR,6)(C,IT,8) — 컬럼은 c1, dept, c2. 결과 표의 값을 쓰시오.",
    ["SELECT AVG(c2) AS a", "FROM t1", "WHERE dept = 'IT';"],
    [{ label: "a", accept: ["6", "6.0"] }],
    "WHERE로 IT 행만 남김(4, 8) → 평균 (4+8)/2 = 6. WHERE가 먼저 거르고, 집계는 그다음.", "SQL"),
  /* ── 7회: Day 1 복습 (인덱스·연산자·출력·반복·경로·chmod) ── */
  Q(7, 1, "절대 경로 구하기",
    "현재 작업 디렉터리의 절대 경로가 다음과 같을 때, 상대 경로로 제시된 디렉터리의 절대 경로를 쓰시오.",
    ["[작업폴더]", "/srv/data/backup/logs", "", "[상대 경로]", '"../../archive"'],
    [{ label: "절대 경로", accept: ["/srv/data/archive"] }],
    "'..' 2개 → logs, backup 삭제 → archive 붙임. 검산: .. 개수 = 지운 폴더 개수(2).", "경로"),
  Q(7, 2, "Linux 권한 숫자 (chmod)",
    "소유자에게 rwx, 그룹에게 rw-, 기타 사용자에게 r-- 권한을 부여하는 chmod의 숫자 모드를 쓰시오.",
    ["chmod ( ① ) run.sh"],
    [{ label: "①", accept: ["764"] }],
    "r=4, w=2, x=1의 합: rwx=7, rw-=6, r--=4 → 764. 세 자리를 각각 따로 더한다.", "Linux"),
  Q(7, 3, "Python 슬라이싱·음수 인덱스",
    "다음 Python 프로그램에 대하여 실행 결과를 쓰시오. (공백 포함 그대로)",
    ['s = "TECHNICIAN"', "print(s[4:8], s[-2])"],
    [{ label: "실행 결과", accept: ["NICI A"] }],
    "T0 E1 C2 H3 N4 I5 C6 I7 A8 N9. s[4:8] = 4~7번 = NICI, s[-2] = 뒤에서 둘째 = A. 쉼표 출력은 공백 한 칸 → NICI A.", "Python"),
  Q(7, 4, "Python 몫·나머지 연산",
    "다음 Python 프로그램에 대하여 실행 결과를 쓰시오.",
    ["print(17 // 5 + 17 % 5)"],
    [{ label: "실행 결과", accept: ["5"] }],
    "17//5 = 몫 3, 17%5 = 나머지 2 → 3+2 = 5.", "Python"),
  Q(7, 5, "Python 문자열 곱 (낚시)",
    "다음 Python 프로그램의 각 줄 실행 결과를 쓰시오.",
    ['a = "7"', "print(a * 3)", "print(int(a) * 3)"],
    [
      { label: "① 첫 번째 print 결과", accept: ["777"] },
      { label: "② 두 번째 print 결과", accept: ["21"] },
    ],
    "a는 문자열이라 a*3은 '7' 3번 반복 = 777. int(a)*3 = 21. 따옴표가 보이면 곱은 반복이다.", "Python"),
  Q(7, 6, "Python 출력 형식 (end + range 3인자)",
    "다음 Python 프로그램에 대하여 실행 결과를 쓰시오.",
    ["for i in range(2, 7, 2):", '    print(i, end="*")'],
    [{ label: "실행 결과", accept: ["2*4*6*"] }],
    "range(2,7,2)는 2, 4, 6 (7 미포함, 2씩 증가). end 구분자는 마지막에도 붙는다 → 2*4*6* (끝의 *까지!).", "Python"),
  Q(7, 7, "Python 반복문 추적",
    "다음 Python 프로그램에 대하여 실행 결과를 쓰시오.",
    ["s = 0", "for i in range(1, 6):", "    if i % 2 == 1:", "        s += i",
     "    else:", "        s -= 1", "print(s)"],
    [{ label: "실행 결과", accept: ["7"] }],
    "추적표: i=1 홀→s=1, i=2 짝→0, i=3 홀→3, i=4 짝→2, i=5 홀→7. 홀수는 더하고 짝수는 1 빼는 분기 — 표 없이 암산하면 틀린다.", "Python"),
  Q(7, 8, "Java 몫·나머지 연산",
    "다음 JAVA 프로그램에 대하여 실행 결과를 쓰시오.",
    ["public class Main {", "    public static void main(String[] args) {",
     "        int a = 9, b = 4;", "        int c = a / b + a % b;",
     "        System.out.print(c);", "    }", "}"],
    [{ label: "실행 결과", accept: ["3"] }],
    "Java int의 /는 몫만: 9/4 = 2. 9%4 = 1 → 2+1 = 3. Python의 //에 해당하는 것이 Java의 /다.", "Java"),
  Q(7, 9, "Java 감소 연산자 (전위/후위)",
    "다음 JAVA 프로그램에 대하여 실행 결과를 쓰시오.",
    ["public class Main {", "    public static void main(String[] args) {",
     "        int x = 10;", "        System.out.print(x-- - --x);", "    }", "}"],
    [{ label: "실행 결과", accept: ["2"] }],
    "x--는 10을 내고 x=9. --x는 x=8로 만든 뒤 8을 냄 → 10-8 = 2. ++와 규칙이 같다: 뒤에 붙으면 '먼저 쓰고', 앞에 붙으면 '먼저 바꾸고'.", "Java"),
  Q(7, 10, "Python 나눗셈 결과 표기 (낚시)",
    "다음 Python 프로그램에 대하여 실행 결과를 쓰시오.",
    ["nums = [2, 4, 6]", "print(nums[1] / 2)"],
    [{ label: "실행 결과", accept: ["2.0"] }],
    "nums[1] = 4, 4/2 = 2.0 — 파이썬 /는 항상 float라 .0까지 적어야 정답. '2'로 쓰면 실전에서 오답.", "Python"),
  Q(7, 11, "Java 문자열 연결 순서 (낚시)",
    "다음 JAVA 프로그램에 대하여 실행 결과를 쓰시오.",
    ["public class Main {", "    public static void main(String[] args) {",
     '        System.out.print(1 + 2 + "3");',
     '        System.out.print("1" + 2 + 3);', "    }", "}"],
    [{ label: "실행 결과", accept: ["33123"] }],
    "왼쪽부터 계산: 1+2=3(숫자 덧셈) 후 \"3\"을 만나 문자열 연결 → 33. 두 번째는 처음부터 문자열이라 전부 연결 → 123. 이어 붙어 33123.", "Java"),
  /* ── 8회: Day 2 복습 (재귀·트리 순회·스택/큐) ── */
  Q(8, 1, "절대 경로 (복습)",
    "현재 작업 디렉터리가 다음과 같을 때, 상대 경로가 가리키는 절대 경로를 쓰시오.",
    ["[작업폴더]", "/usr/local/share/doc", "", "[상대 경로]", '"../../lib/./python"'],
    [{ label: "절대 경로", accept: ["/usr/local/lib/python"] }],
    "'..' 2개로 doc, share 삭제. '.'은 무시 → /usr/local/lib/python", "경로"),
  Q(8, 2, "Linux 명령어 (복습)",
    "다음 각 기능에 해당하는 명령어를 보기에서 골라 쓰시오.",
    ["[보기]", "grep  mv  mkdir  ps  chmod  tar", "cat  chown  ln  df  top  touch"],
    [
      { label: "① 파일의 소유자를 변경", accept: ["chown"], mode: "ci" },
      { label: "② 특정 문자열이 포함된 줄을 검색", accept: ["grep"], mode: "ci" },
    ],
    "chown = CHange OWNer(소유자), chmod = CHange MODe(권한). grep은 패턴 검색.", "Linux"),
  Q(8, 3, "트리 전위 순회",
    "다음 Python 프로그램에 대하여 실행 결과를 쓰시오.",
    ["class Node:", "    def __init__(self, key):", "        self.left=None",
     "        self.right=None", "        self.key=key", "",
     "def testFunction(root):", "    if root:", '        print(root.key, end=",")',
     "        testFunction(root.left)", "        testFunction(root.right)", "",
     "root=Node(8)", "root.left=Node(3)", "root.right=Node(10)",
     "root.left.left=Node(1)", "root.left.right=Node(6)",
     "root.right.right=Node(14)", "", "testFunction(root)"],
    [{ label: "실행 결과", accept: ["8,3,1,6,10,14,"] }],
    "print가 두 호출보다 앞 → 전위(자신→왼쪽→오른쪽). 8,3,1,6,10,14, — 끝의 쉼표까지!", "Python"),
  Q(8, 4, "트리 중위 순회",
    "다음 Python 프로그램에 대하여 실행 결과를 쓰시오. (end=\" \"로 공백 구분)",
    ["class Node:", "    def __init__(self, key):", "        self.left=None",
     "        self.right=None", "        self.key=key", "",
     "def testFunction(root):", "    if root:", "        testFunction(root.left)",
     '        print(root.key, end=" ")', "        testFunction(root.right)", "",
     "root=Node(8)", "root.left=Node(3)", "root.right=Node(10)",
     "root.left.left=Node(1)", "root.left.right=Node(6)",
     "root.right.right=Node(14)", "", "testFunction(root)"],
    [{ label: "실행 결과 (끝 공백 제외)", accept: ["1 3 6 8 10 14"] }],
    "중위(왼→자신→오른). 이진 탐색 트리라 결과가 오름차순이 되는 것도 확인 포인트.", "Python"),
  Q(8, 5, "트리 후위 순회",
    "다음 Python 프로그램에 대하여 실행 결과를 쓰시오.",
    ["def testFunction(root):", "    if root:", "        testFunction(root.left)",
     "        testFunction(root.right)", '        print(root.key, end="-")', "",
     "root=Node(1)", "root.left=Node(2)", "root.right=Node(3)",
     "root.left.left=Node(4)", "root.left.right=Node(5)",
     "root.right.right=Node(6)", "", "testFunction(root)"],
    [{ label: "실행 결과", accept: ["4-5-2-6-3-1-"] }],
    "후위(왼→오른→자신): 2의 자식 4,5 먼저 → 2 → 3의 자식 6 → 3 → 루트 1.", "Python"),
  Q(8, 6, "재귀 (팩토리얼)",
    "다음 Python 프로그램에 대하여 실행 결과를 쓰시오.",
    ["def f(n):", "    if n <= 1:", "        return 1",
     "    return n * f(n - 1)", "", "print(f(5))"],
    [{ label: "실행 결과", accept: ["120"] }],
    "바닥 f(1)=1부터 거꾸로: 2*1=2 → 3*2=6 → 4*6=24 → 5*24=120.", "Python"),
  Q(8, 7, "재귀 (자릿수 합)",
    "다음 Python 프로그램에 대하여 실행 결과를 쓰시오.",
    ["def g(n):", "    if n == 0:", "        return 0",
     "    return n % 10 + g(n // 10)", "", "print(g(1234))"],
    [{ label: "실행 결과", accept: ["10"] }],
    "% 10은 맨 끝 자리, // 10은 끝 자리 제거. 4+3+2+1 = 10. Day1의 몫·나머지가 재귀와 결합된 형태.", "Python"),
  Q(8, 8, "스택 (괄호 짝 검사)",
    "다음 Python 프로그램에 대하여 각 물음에 답하시오. (True 또는 False로 답)",
    ["def valid(s):", "    st = []", "    for ch in s:", "        if ch == '(':",
     "            st.append(ch)", "        elif ch == ')':", "            if not st:",
     "                return False", "            st.pop()", "    return len(st) == 0",
     "", 'print(valid("(()())"))', 'print(valid("())("))'],
    [
      { label: "① 첫 번째 출력", accept: ["True"], mode: "ci" },
      { label: "② 두 번째 출력", accept: ["False"], mode: "ci" },
    ],
    "①은 모든 짝이 맞아 스택이 비어 True. ②는 세 번째 ')'에서 스택이 비어 있어 즉시 False.", "Python"),
  Q(8, 9, "큐 (FIFO)",
    "다음 Python 프로그램에 대하여 실행 결과를 쓰시오. (리스트 형식 그대로)",
    ["q = [1, 2, 3]", "q.append(4)", "x = q.pop(0)", "q.append(5)", "print(q, x)"],
    [{ label: "실행 결과", accept: ["[2, 3, 4, 5] 1"] }],
    "pop(0)은 앞에서 꺼냄(FIFO=큐) → x=1. 남은 [2,3,4]에 5 추가 → [2, 3, 4, 5] 1. pop()이면 스택.", "Python"),
  Q(8, 10, "재귀 (피보나치)",
    "다음 Python 프로그램에 대하여 실행 결과를 쓰시오.",
    ["def fib(n):", "    if n <= 2:", "        return 1",
     "    return fib(n - 1) + fib(n - 2)", "", "print(fib(7))"],
    [{ label: "실행 결과", accept: ["13"] }],
    "1,1,2,3,5,8,13 — 7번째는 13. 표로 fib(1)부터 차례로 채워 올라가면 재귀 추적보다 빠르다.", "Python"),
  Q(8, 11, "SQL 수행 결과 (NOT IN)",
    "t1: (A,5)(D,2)(F,3)(G,1) / t2: (A,3)(C,7)(D,6)(H,2)일 때 결과 값을 쓰시오.",
    ["SELECT SUM(c2) AS ans", "FROM t2", "WHERE c1 NOT IN (SELECT c1 FROM t1);"],
    [{ label: "ans", accept: ["9"] }],
    "t1의 c1 = {A,D,F,G}. t2에서 여기 없는 행은 C(7), H(2) → 9. 집계는 FROM의 t2 값으로.", "SQL"),
  /* ── 9회: Day 3 복습 (Java 객체지향) ── */
  Q(9, 1, "Linux 권한 (복습)",
    "소유자·그룹·기타 사용자 모두에게 읽기와 실행만 허용(r-x)하는 chmod 숫자 모드를 쓰시오.",
    ["chmod ( ① ) app.sh"],
    [{ label: "①", accept: ["555"] }],
    "r-x = 4+1 = 5, 세 자리 모두 5 → 555.", "Linux"),
  Q(9, 2, "Java 키워드 (abstract)",
    "몸통 없는 메소드를 선언하기 위해 ( ① )과 ( ② )에 공통으로 들어갈 키워드를 쓰시오.",
    ["( ① ) class Shape {", "    ( ② ) void draw();", "}"],
    [
      { label: "①", accept: ["abstract"] },
      { label: "②", accept: ["abstract"] },
    ],
    "몸통 없는(세미콜론으로 끝나는) 메소드 = abstract 메소드이고, 이를 가진 클래스도 abstract여야 한다.", "Java"),
  Q(9, 3, "Java 생성자 체이닝",
    "다음 JAVA 프로그램의 실행 결과를 쓰시오.",
    ["class X {", "    X() { System.out.print('1'); }",
     "    X(int a) { this(); System.out.print('2'); }", "}",
     "class Y extends X {", "    Y() { super(9); System.out.print('3'); }", "}",
     "public class Main {", "    public static void main(String[] args) {",
     "        new Y();", "    }", "}"],
    [{ label: "실행 결과", accept: ["123"] }],
    "super(9) → X(int) → this() → X(): 1 출력 → X(int) 본문 2 → Y() 본문 3. 답 123.", "Java"),
  Q(9, 4, "Java == vs equals (낚시)",
    "다음 JAVA 프로그램의 실행 결과를 쓰시오.",
    ["public class Main {", "    public static void main(String[] args) {",
     '        String a = "CBT";', '        String b = new String("CBT");',
     '        System.out.print(a == b);', "        System.out.print(a.equals(b));",
     "    }", "}"],
    [{ label: "실행 결과", accept: ["falsetrue"], mode: "ci" }],
    "리터럴 a와 new로 만든 b는 주소가 다름 → == 는 false. 내용은 같으므로 equals는 true. 이어 붙어 falsetrue.", "Java"),
  Q(9, 5, "Java static 카운터",
    "다음 JAVA 프로그램의 실행 결과를 쓰시오.",
    ["class Item {", "    static int cnt = 0;", "    int id;",
     "    Item() { cnt++; id = cnt; }", "}",
     "public class Main {", "    public static void main(String[] args) {",
     "        new Item(); Item b = new Item(); new Item();",
     '        System.out.print(Item.cnt + "," + b.id);', "    }", "}"],
    [{ label: "실행 결과", accept: ["3,2"] }],
    "static cnt는 공유되어 3까지 증가. b는 두 번째 생성이라 id는 그 시점의 2. 공유(static) vs 개별(인스턴스) 구분.", "Java"),
  Q(9, 6, "Java 오버라이딩 (다형성)",
    "다음 JAVA 프로그램의 실행 결과를 쓰시오.",
    ["class Parent {", '    void run() { System.out.print("P"); }', "}",
     "class Child extends Parent {", '    void run() { System.out.print("C"); }', "}",
     "public class Main {", "    public static void main(String[] args) {",
     "        Parent p = new Child();", "        p.run();",
     "        Parent q = new Parent();", "        q.run();", "    }", "}"],
    [{ label: "실행 결과", accept: ["CP"], mode: "ci" }],
    "실행되는 것은 선언 타입이 아니라 실제 객체의 메소드 → Child의 C, 그다음 Parent의 P.", "Java"),
  Q(9, 7, "Java 오버로딩",
    "다음 JAVA 프로그램의 실행 결과를 쓰시오.",
    ["public class Main {", "    static int sum(int a, int b) { return a + b; }",
     "    static double sum(double a, int b) { return a + b; }",
     "    public static void main(String[] args) {",
     '        System.out.print(sum(10, 5));', '        System.out.print(",");',
     "        System.out.print(sum(10.0, 5));", "    }", "}"],
    [{ label: "실행 결과", accept: ["15,15.0"] }],
    "인자 타입에 맞는 메소드가 선택된다(오버로딩). int끼리는 15, double이 섞이면 15.0으로 출력.", "Java"),
  Q(9, 8, "Java 다운캐스팅",
    "Cat에만 있는 메소드 meow()를 호출하기 위해 ( ① )에 들어갈 캐스팅 구문을 쓰시오.",
    ["Animal a = new Cat();", "( ① ).meow();"],
    [{ label: "①", accept: ["((Cat)a)", "((Cat) a)"] }],
    "부모 타입 변수로는 자식 고유 메소드를 못 부른다 → ((Cat)a).meow()로 다운캐스팅.", "Java"),
  Q(9, 9, "SQL 와일드카드 (복습)",
    "이름이 '수'로 끝나는 사람을 모두 찾는다. ( ① )에 들어갈 패턴을 쓰시오.",
    ["SELECT * FROM emp WHERE name LIKE '( ① )';"],
    [{ label: "①", accept: ["%수"] }],
    "'~로 끝난다' → 앞쪽만 % → %수. '~로 시작'이면 수%, '포함'이면 %수%.", "SQL"),
  Q(9, 10, "SQL 작성 (DROP)",
    "test 테이블의 구조와 데이터를 모두 삭제하고, 연관 조건이 있다면 그것까지 삭제하는 쿼리를 3개의 키워드와 테이블 이름만 사용하여 쓰시오.",
    null,
    [{ label: "SQL", accept: ["DROP TABLE test CASCADE"], mode: "sql", ph: "쿼리 전체 입력" }],
    "구조까지 삭제 = DROP, 연관 조건까지 = CASCADE. 예시문제 10번과 동일한 형태.", "SQL"),
  Q(9, 11, "SQL 수행 결과 (COUNT + GROUP BY)",
    "t1: (A,IT)(B,HR)(C,IT)(D,IT)(E,HR) — 컬럼은 c1, dept. 결과 표를 채우시오. (dept 오름차순)",
    ["SELECT dept, COUNT(*) AS n", "FROM t1", "GROUP BY dept", "ORDER BY dept;"],
    [
      { label: "1행 dept", accept: ["HR"], mode: "ci" },
      { label: "1행 n", accept: ["2"] },
      { label: "2행 dept", accept: ["IT"], mode: "ci" },
      { label: "2행 n", accept: ["3"] },
    ],
    "dept로 묶어 행 개수를 셈: HR 2건(B,E), IT 3건(A,C,D). 오름차순이라 HR이 먼저.", "SQL"),
  /* ── 10회: Day 4 복습 (SQL 집중) ── */
  Q(10, 1, "절대 경로 (복습)",
    "현재 작업 디렉터리가 다음과 같을 때, 상대 경로가 가리키는 절대 경로를 쓰시오.",
    ["[작업폴더]", "/opt/db/mysql/data", "", "[상대 경로]", '"../../backup/daily"'],
    [{ label: "절대 경로", accept: ["/opt/db/backup/daily"] }],
    "'..' 2개 → data, mysql 삭제 → backup/daily 붙임.", "경로"),
  Q(10, 2, "Linux 명령어 (복습)",
    "다음 각 기능에 해당하는 명령어를 보기에서 골라 쓰시오.",
    ["[보기]", "top  vi  cat  ls  pwd  echo", "ifconfig  chmod  rm  cp  cd  export"],
    [
      { label: "① 파일·디렉토리를 다른 위치로 복사", accept: ["cp"], mode: "ci" },
      { label: "② 실행 중인 프로세스를 실시간 모니터링", accept: ["top"], mode: "ci" },
    ],
    "cp = CoPy, top = Table Of Processes. mv는 이동, ps는 목록 스냅샷.", "Linux"),
  Q(10, 3, "SQL 조건 검색 + COUNT",
    "emp: (1,김철수,IT,300)(2,박영희,HR,250)(3,이민수,IT,400)(4,최지우,SALES,350)(5,정한별,IT,200)(6,강도현,HR,450) — 컬럼은 id, name, dept, sal. 결과 값을 쓰시오.",
    ["SELECT COUNT(*) AS n", "FROM emp", "WHERE sal >= 300;"],
    [{ label: "n", accept: ["4"] }],
    "sal 300 이상: 300, 400, 350, 450 → 4건. COUNT(*)는 조건을 통과한 행의 개수.", "SQL"),
  Q(10, 4, "SQL GROUP BY 집계",
    "emp 테이블에 대하여 다음 쿼리의 실행 결과를 표로 채우시오. (dept 오름차순)",
    ["[emp]", "id  name    dept   sal",
     "1   김철수  IT     300", "2   박영희  HR     250", "3   이민수  IT     400",
     "4   최지우  SALES  350", "5   정한별  IT     200", "6   강도현  HR     450", "",
     "SELECT dept, COUNT(*) AS n, SUM(sal) AS total", "FROM emp",
     "GROUP BY dept", "ORDER BY dept;"],
    [
      { label: "1행 dept", accept: ["HR"], mode: "ci" },
      { label: "1행 n", accept: ["2"] },
      { label: "1행 total", accept: ["700"] },
      { label: "2행 dept", accept: ["IT"], mode: "ci" },
      { label: "2행 n", accept: ["3"] },
      { label: "2행 total", accept: ["900"] },
    ],
    "HR = 250+450 = 700(2건), IT = 300+400+200 = 900(3건), SALES = 350(1건). 오름차순이라 HR→IT→SALES.", "SQL"),
  Q(10, 5, "SQL HAVING",
    "emp 테이블에 대하여 다음 쿼리의 실행 결과를 쓰시오.",
    ["[emp]", "id  name    dept   sal",
     "1   김철수  IT     300", "2   박영희  HR     250", "3   이민수  IT     400",
     "4   최지우  SALES  350", "5   정한별  IT     200", "6   강도현  HR     450", "",
     "SELECT dept", "FROM emp", "GROUP BY dept", "HAVING COUNT(*) >= 3;"],
    [{ label: "dept", accept: ["IT"], mode: "ci" }],
    "인원 3명 이상인 부서만: HR 2, IT 3, SALES 1 → IT. 그룹 조건은 HAVING, 개별 행 조건은 WHERE.", "SQL"),
  Q(10, 6, "SQL WHERE + AVG",
    "emp 테이블에 대하여 다음 쿼리의 실행 결과 값을 쓰시오. (소수점까지)",
    ["[emp]", "id  name    dept   sal",
     "1   김철수  IT     300", "2   박영희  HR     250", "3   이민수  IT     400",
     "4   최지우  SALES  350", "5   정한별  IT     200", "6   강도현  HR     450", "",
     "SELECT AVG(sal) AS a", "FROM emp", "WHERE dept = 'IT';"],
    [{ label: "a", accept: ["300.0", "300"] }],
    "IT의 300, 400, 200 → 평균 300.0. WHERE가 먼저 거르고 집계는 그다음(실행 순서).", "SQL"),
  Q(10, 7, "SQL 조인 (JOIN)",
    "emp, dept 두 테이블에 대하여 다음 쿼리의 실행 결과를 표로 채우시오. (name 가나다순)",
    ["[emp]", "id  name    dept   sal",
     "1   김철수  IT     300", "2   박영희  HR     250", "3   이민수  IT     400",
     "4   최지우  SALES  350", "5   정한별  IT     200", "6   강도현  HR     450", "",
     "[dept]", "dcode  dname",
     "IT     개발부", "HR     인사부", "FIN    재무부", "",
     "SELECT e.name, d.dname", "FROM emp e, dept d",
     "WHERE e.dept = d.dcode AND e.sal >= 400", "ORDER BY e.name;"],
    [
      { label: "1행 name", accept: ["강도현"] },
      { label: "1행 dname", accept: ["인사부"] },
      { label: "2행 name", accept: ["이민수"] },
      { label: "2행 dname", accept: ["개발부"] },
    ],
    "dept=dcode로 짝을 맞춘 뒤 sal 400 이상만: 이민수(IT,400)→개발부, 강도현(HR,450)→인사부. 가나다순이라 강도현 먼저.", "SQL"),
  Q(10, 8, "SQL 정렬 + 상위 N건",
    "emp 테이블에서 급여가 가장 높은 2명의 이름을 순서대로 쓰시오.",
    ["[emp]", "id  name    dept   sal",
     "1   김철수  IT     300", "2   박영희  HR     250", "3   이민수  IT     400",
     "4   최지우  SALES  350", "5   정한별  IT     200", "6   강도현  HR     450", "",
     "SELECT name", "FROM emp", "ORDER BY sal DESC", "LIMIT 2;"],
    [
      { label: "1행", accept: ["강도현"] },
      { label: "2행", accept: ["이민수"] },
    ],
    "내림차순 450(강도현) → 400(이민수). DESC 내림차순, ASC(기본) 오름차순.", "SQL"),
  Q(10, 9, "SQL 서브쿼리 (NOT IN)",
    "emp, dept 두 테이블에 대하여 다음 쿼리의 실행 결과를 쓰시오.",
    ["[emp]", "id  name    dept   sal",
     "1   김철수  IT     300", "2   박영희  HR     250", "3   이민수  IT     400",
     "4   최지우  SALES  350", "5   정한별  IT     200", "6   강도현  HR     450", "",
     "[dept]", "dcode  dname",
     "IT     개발부", "HR     인사부", "FIN    재무부", "",
     "SELECT dname", "FROM dept", "WHERE dcode NOT IN (SELECT dept FROM emp);"],
    [{ label: "dname", accept: ["재무부"] }],
    "서브쿼리 = {IT, HR, SALES}. dept에서 여기 없는 dcode는 FIN → 재무부. 괄호부터 목록으로 적고 O/X.", "SQL"),
  Q(10, 10, "SQL 작성 (UPDATE)",
    "emp 테이블에서 dept가 'SALES'인 사원의 sal을 400으로 변경하는 SQL 쿼리를 쓰시오.",
    null,
    [{ label: "SQL", accept: ["UPDATE emp SET sal = 400 WHERE dept = 'SALES'"], mode: "sql", ph: "쿼리 전체 입력" }],
    "UPDATE 테이블 SET 컬럼 = 값 WHERE 조건; WHERE 누락은 전체 행이 바뀌므로 오답.", "SQL"),
  Q(10, 11, "SQL 작성 (컬럼 삭제)",
    "emp 테이블에서 sal 컬럼을 삭제하는 SQL 쿼리를 쓰시오. (키워드 4개와 테이블·컬럼 이름만 사용)",
    null,
    [{ label: "SQL", accept: ["ALTER TABLE emp DROP COLUMN sal"], mode: "sql", ph: "쿼리 전체 입력" }],
    "컬럼 삭제 = ALTER TABLE ~ DROP COLUMN. 추가는 ADD, 테이블 자체 삭제는 DROP TABLE.", "SQL"),
  /* ── 11회: Day 5 복습 (오류 찾기·자료형 종합) ── */
  Q(11, 1, "절대 경로 (중간 .. 낚시)",
    "현재 작업 디렉터리가 다음과 같을 때, 상대 경로가 가리키는 절대 경로를 쓰시오.",
    ["[작업폴더]", "/home/student/project/src", "", "[상대 경로]", '"./test/../config"'],
    [{ label: "절대 경로", accept: ["/home/student/project/src/config"] }],
    "'.'은 무시, test로 들어갔다가 '..'로 취소 → 제자리(src) → config. 중간의 ..는 직전 폴더를 취소한다.", "경로"),
  Q(11, 2, "Linux 권한 (0 포함)",
    "소유자에게 rwx, 그룹에게 r-x, 기타 사용자에게는 아무 권한도 주지 않는 chmod 숫자 모드를 쓰시오.",
    ["chmod ( ① ) secret.sh"],
    [{ label: "①", accept: ["750"] }],
    "rwx=7, r-x=5, 권한 없음=0 → 750. 0을 빠뜨리고 75로 쓰지 않도록 주의.", "Linux"),
  Q(11, 3, "Python 딕셔너리 메소드",
    "다음 Python 프로그램에 대하여 실행 결과를 쓰시오. (출력 형식 그대로)",
    ["d = {'a': 1, 'b': 2, 'c': 3}", "print(sorted(d.keys()), sum(d.values()))"],
    [{ label: "실행 결과", accept: ["['a', 'b', 'c'] 6"] }],
    "keys()는 키 목록 → 정렬 시 ['a', 'b', 'c']. values()의 합은 6. 리스트 형식과 공백까지 그대로.", "Python"),
  Q(11, 4, "Python 문자열 결합 (join)",
    "리스트의 각 요소를 '-'로 이어 붙이려 한다. ( ① )에 들어갈 메소드를 쓰시오.",
    ["lst = ['A', 'B', 'C']", 'print("-".( ① )(lst))'],
    [{ label: "①", accept: ["join", "join()"], mode: "ci" }],
    "'구분자'.join(리스트) → A-B-C. 반대는 split(). 구분자가 앞에 오는 순서에 주의.", "Python"),
  Q(11, 5, "Python 메소드 체이닝",
    "다음 Python 프로그램에 대하여 실행 결과를 쓰시오.",
    ['s = "  Hello World  "', 'print(s.strip().upper().replace(" ", "_"))'],
    [{ label: "실행 결과", accept: ["HELLO_WORLD"] }],
    "왼쪽부터: strip(공백 제거) → upper(대문자) → replace(공백을 _로). 한 단계씩 결과를 적어가며 추적.", "Python"),
  Q(11, 6, "Python 리스트 정렬",
    "다음 Python 프로그램에 대하여 실행 결과를 쓰시오. (리스트 형식 그대로)",
    ["lst = [3, 1, 2]", "lst.sort(reverse=True)", "print(lst)"],
    [{ label: "실행 결과", accept: ["[3, 2, 1]"] }],
    "sort(reverse=True)는 내림차순. sort()는 원본을 바꾸고 None 반환 — lst = lst.sort()로 쓰면 None이 되는 함정.", "Python"),
  Q(11, 7, "Python 오류 찾기 (IndexError)",
    "다음 프로그램에 대하여 각 물음에 답하시오.",
    ["1  nums = [1, 2, 3]", "2  total = 0", "3  for i in range(4):",
     "4      total += nums[i]", "5  print(total)"],
    [
      { label: "① 오류가 발생하는 Line 번호", accept: ["4"] },
      { label: "② 오류의 종류 (영문)", accept: ["IndexError"], mode: "ci" },
      { label: "③ 수정 후 실행 결과", accept: ["6"] },
    ],
    "range(4)는 0~3인데 인덱스는 0~2뿐 → i=3에서 line 4가 IndexError. range(3)으로 고치면 1+2+3=6.", "Python"),
  Q(11, 8, "Python 오류 찾기 (TypeError)",
    "다음 프로그램에 대하여 각 물음에 답하시오.",
    ["1  age = 20", '2  print("나이: " + age)'],
    [
      { label: "① 오류가 발생하는 Line 번호", accept: ["2"] },
      { label: "② 수정 후 출력", accept: ["나이: 20"] },
    ],
    "파이썬은 문자열+정수가 TypeError. str(age)로 감싸거나 쉼표로 넘긴다. 자바는 자동 변환되어 정상 — 언어 차이가 출제 포인트.", "Python"),
  Q(11, 9, "Java 오류 찾기 (컴파일)",
    "다음 JAVA 프로그램에서 오류가 발생하는 Line의 번호를 쓰시오.",
    ["1  public class Main {", "2      public static void main(String[] args) {",
     "3          int a = 10;", '4          String b = "5";',
     "5          System.out.print(a + b);", "6          int c = a + b;",
     "7      }", "8  }"],
    [{ label: "Line 번호", accept: ["6"] }],
    "line 5는 숫자+문자열이 문자열 105로 출력되어 정상. line 6은 그 문자열을 int에 담으려 해서 컴파일 오류.", "Java"),
  Q(11, 10, "Java 배열 최댓값 찾기",
    "다음 JAVA 프로그램에 대하여 실행 결과를 쓰시오.",
    ["public class Main {", "    public static void main(String[] args) {",
     "        int[] arr = {4, 7, 2, 9};", "        int max = arr[0];",
     "        for (int i = 1; i < arr.length; i++) {",
     "            if (arr[i] > max) max = arr[i];", "        }",
     "        System.out.print(max);", "    }", "}"],
    [{ label: "실행 결과", accept: ["9"] }],
    "max 추적: 4 → 7(7>4) → 7(2는 작음) → 9. i=1부터 시작하는 이유는 arr[0]을 이미 max에 넣었기 때문.", "Java"),
  Q(11, 11, "SQL 집계 함수 연산",
    "t1: (A,10)(B,20)(C,30)(D,40) — 컬럼은 c1, c2. 결과 값을 쓰시오.",
    ["SELECT MAX(c2) - MIN(c2) AS gap", "FROM t1;"],
    [{ label: "gap", accept: ["30"] }],
    "MAX 40 - MIN 10 = 30. 집계 함수끼리 사칙연산이 가능하고, 결과 컬럼명은 AS 별칭.", "SQL"),
  /* ── 12회: Day 6 복습 (OS·네트워크·Linux 심화) ── */
  Q(12, 1, "절대 경로 (3단계 상위)",
    "현재 작업 디렉터리가 다음과 같을 때, 상대 경로가 가리키는 절대 경로를 쓰시오.",
    ["[작업폴더]", "/var/log/nginx/access/2026", "", "[상대 경로]", '"../../../error"'],
    [{ label: "절대 경로", accept: ["/var/log/error"] }],
    "'..' 3개 → 2026, access, nginx 삭제 → /var/log에 error를 붙임.", "경로"),
  Q(12, 2, "chmod 문자 → 숫자",
    "파일의 권한이 다음과 같을 때, 이를 chmod 숫자 모드로 표현하시오.",
    ["-rwxr-x--x"],
    [{ label: "숫자 모드", accept: ["751"] }],
    "맨 앞 '-'는 파일 종류라 제외. rwx=7, r-x=5, --x=1 → 751. 뒤 9글자만 3개씩 끊는다.", "Linux"),
  Q(12, 3, "Linux 명령어 (심화)",
    "다음 각 기능에 해당하는 명령어를 보기에서 골라 쓰시오.",
    ["[보기]", "mv  mkdir  rmdir  find  ps  kill", "tar  df  du  ln  head  tail"],
    [
      { label: "① 파일 이름 변경 또는 다른 위치로 이동", accept: ["mv"], mode: "ci" },
      { label: "② 실행 중인 프로세스를 강제 종료", accept: ["kill"], mode: "ci" },
    ],
    "mv = MoVe(같은 폴더면 이름 변경). kill은 ps로 PID를 찾아 종료. find는 파일 검색, grep은 내용 검색.", "Linux"),
  Q(12, 4, "Linux 파이프와 리다이렉션",
    "다음 명령이 '프로세스 목록에서 python이 포함된 줄만 골라 파일에 덮어써 저장'하도록 ( ① ), ( ② )에 들어갈 기호를 쓰시오.",
    ["ps -ef ( ① ) grep python ( ② ) result.txt"],
    [
      { label: "① 출력을 다음 명령의 입력으로", accept: ["|"] },
      { label: "② 파일에 덮어써 저장", accept: [">"] },
    ],
    "| 는 파이프(출력→입력), > 는 덮어쓰기 저장, >> 는 이어붙이기.", "Linux"),
  Q(12, 5, "운영체제 용어",
    "다음 설명에 해당하는 용어를 쓰시오.",
    ["① 실행 중인 프로그램으로, 운영체제로부터 독립된 메모리 공간을 할당받는 단위",
     "② ① 내부에서 실행되는 더 작은 단위로, 같은 ① 안에서 메모리를 공유한다"],
    [
      { label: "①", accept: ["프로세스", "process"], mode: "ci" },
      { label: "②", accept: ["스레드", "쓰레드", "thread"], mode: "ci" },
    ],
    "프로세스는 독립 메모리, 스레드는 공유 메모리. 공유하기 때문에 동기화 문제가 생긴다.", "Linux"),
  Q(12, 6, "자료구조 용어",
    "다음 설명에 해당하는 자료구조의 이름을 쓰시오.",
    ["① 나중에 넣은 데이터가 먼저 나오는(LIFO) 구조",
     "② 먼저 넣은 데이터가 먼저 나오는(FIFO) 구조"],
    [
      { label: "①", accept: ["스택", "stack"], mode: "ci" },
      { label: "②", accept: ["큐", "queue"], mode: "ci" },
    ],
    "스택 = 접시 쌓기(append/pop), 큐 = 줄 서기(append/pop(0)). 코드에서는 pop의 인자 유무로 구분.", "Python"),
  Q(12, 7, "네트워크 기초",
    "다음 설명에 해당하는 용어 또는 값을 쓰시오.",
    ["① 자기 자신을 가리키는 특수한 IP 주소(루프백 주소)",
     "② 도메인 이름을 IP 주소로 변환해 주는 시스템의 약자"],
    [
      { label: "①", accept: ["127.0.0.1"] },
      { label: "②", accept: ["DNS"], mode: "ci" },
    ],
    "127.0.0.1 = localhost. DNS = Domain Name System.", "Linux"),
  Q(12, 8, "진법 변환",
    "10진수 13을 2진수로 변환하여 쓰시오.",
    null,
    [{ label: "2진수", accept: ["1101"] }],
    "2로 나눈 나머지를 아래에서 위로: 1,0,1,1 → 1101. 검산은 자리값 8+4+0+1 = 13.", "Linux"),
  Q(12, 9, "SQL 제약조건",
    "sid가 중복되지 않고 NULL도 될 수 없도록 지정하려 한다. ( ① )에 들어갈 키워드를 쓰시오.",
    ["CREATE TABLE student (", "    sid INT ( ① ) KEY,",
     "    name VARCHAR(20) NOT NULL", ");"],
    [{ label: "①", accept: ["PRIMARY"], mode: "ci" }],
    "기본키 = PRIMARY KEY(중복 불가 + NULL 불가). UNIQUE는 NULL을 허용한다는 점이 차이.", "SQL"),
  Q(12, 10, "SQL 뷰 생성",
    "emp 테이블에서 dept가 'IT'인 행만 보여주는 뷰 it_emp를 생성하는 SQL 쿼리를 쓰시오.",
    null,
    [{ label: "SQL", accept: ["CREATE VIEW it_emp AS SELECT * FROM emp WHERE dept = 'IT'"], mode: "sql", ph: "쿼리 전체 입력" }],
    "CREATE VIEW 이름 AS SELECT ...; 형태가 고정. 삭제는 DROP VIEW it_emp;", "SQL"),
  Q(12, 11, "SQL COUNT DISTINCT",
    "t1: (A,3)(B,7)(C,3)(D,7)(E,1) — 컬럼은 c1, c2. 결과 값을 쓰시오.",
    ["SELECT COUNT(DISTINCT c2) AS n", "FROM t1;"],
    [{ label: "n", accept: ["3"] }],
    "c2의 값 3,7,3,7,1에서 중복 제거하면 {3,7,1} → 3. COUNT(*)였다면 전체 행 수 5.", "SQL"),
  /* ── 13회: Day 7 실전 종합 모의 ── */
  Q(13, 1, "절대 경로",
    "현재 작업 디렉터리가 다음과 같을 때, 상대 경로가 가리키는 절대 경로를 쓰시오.",
    ["[작업폴더]", "/Users/kim/dev/app/src", "", "[상대 경로]", '"../test/./unit"'],
    [{ label: "절대 경로", accept: ["/Users/kim/dev/app/test/unit"] }],
    "'..' 1개로 src 삭제 → app에서 test 진입 → '.'은 무시 → unit.", "경로"),
  Q(13, 2, "Linux 터미널 명령어",
    "다음 각 기능에 해당하는 명령어를 보기에서 골라 쓰시오.",
    ["[보기]", "top  vi  cat  ls  pwd  echo", "ifconfig  chmod  rm  cp  cd  export"],
    [
      { label: "① 문자열이나 변수의 값을 화면에 출력", accept: ["echo"], mode: "ci" },
      { label: "② 파일·디렉토리의 접근 권한을 변경", accept: ["chmod"], mode: "ci" },
    ],
    "echo는 출력, chmod는 권한 변경. 소유자 변경인 chown과 구분.", "Linux"),
  Q(13, 3, "Python 슬라이싱 종합",
    "다음 Python 프로그램에 대하여 실행 결과를 쓰시오. (출력 형식 그대로)",
    ['s = "DATABASE"', "print(s[:4], s[-3:])"],
    [{ label: "실행 결과", accept: ["DATA ASE"] }],
    "s[:4]는 처음부터 4번 직전 = DATA. s[-3:]는 뒤에서 3번째부터 끝 = ASE. 쉼표는 공백 한 칸.", "Python"),
  Q(13, 4, "Python 딕셔너리 (get + 출력 형식)",
    "다음 프로그램에 대하여 각 물음에 답하시오.",
    ["def count(lst):", "    d = {}", "    for w in lst:",
     "        d[w] = d.( ① )(w, 0) + 1", "    return d", "",
     'print(count(["a", "b", "a", "c", "a"]))'],
    [
      { label: "① 알맞은 메소드", accept: ["get", "get()"], mode: "ci" },
      { label: "② 실행 결과 (형식 그대로)", accept: ["{'a': 3, 'b': 1, 'c': 1}"] },
    ],
    "인자 2개(w, 0) → get. 출력은 중괄호·작은따옴표·콜론 뒤 공백까지 그대로 적어야 한다.", "Python"),
  Q(13, 5, "Python 재귀 (문자열 누적)",
    "다음 Python 프로그램에 대하여 실행 결과를 쓰시오.",
    ["def f(n):", "    if n <= 0:", '        return ""',
     "    return f(n - 1) + str(n)", "", "print(f(4))"],
    [{ label: "실행 결과", accept: ["1234"] }],
    "재귀 호출이 앞에 있어 바닥부터 올라오며 붙는다: '1'→'12'→'123'→'1234'. 순서가 반대면 4321.", "Python"),
  Q(13, 6, "Python 오류 찾기 (NameError)",
    "다음 프로그램에 대하여 각 물음에 답하시오.",
    ["1  def average(nums):", "2      total = 0", "3      for n in nums:",
     "4          total += n", "5      return total / len(nums)", "6",
     "7  data = [10, 20, 30]", "8  print(avarage(data))"],
    [
      { label: "① 오류가 발생하는 Line 번호", accept: ["8"] },
      { label: "② 수정 후 실행 결과", accept: ["20.0"] },
    ],
    "line 8의 avarage는 average의 오타 → NameError. 수정 후 60/3 = 20.0 (파이썬 /는 항상 실수).", "Python"),
  Q(13, 7, "Java 키워드 (static)",
    "실행 결과가 2가 나오도록 ( ① )에 들어갈 키워드를 한 단어로 쓰시오.",
    ["class Counter {", "    ( ① ) int total = 0;", "    Counter() { total++; }", "}",
     "", "public class Main {", "    public static void main(String[] args) {",
     "        new Counter();", "        new Counter();",
     "        System.out.print(Counter.total);", "    }", "}"],
    [{ label: "①", accept: ["static"] }],
    "클래스 이름으로 접근하고 인스턴스가 값을 공유 → static. 생성자 2회 호출로 2.", "Java"),
  Q(13, 8, "Java 배열 역순 출력",
    "다음 JAVA 프로그램에 대하여 실행 결과를 쓰시오.",
    ["public class Main {", "    public static void main(String[] args) {",
     "        int[] a = {1, 2, 3};",
     "        for (int i = a.length - 1; i >= 0; i--) {",
     "            System.out.print(a[i]);", "        }", "    }", "}"],
    [{ label: "실행 결과", accept: ["321"] }],
    "i는 2 → 1 → 0으로 감소 → a[2], a[1], a[0] = 3, 2, 1. Java print는 이어 붙는다.", "Java"),
  Q(13, 9, "Java 생성자 체이닝",
    "다음 JAVA 프로그램에 대하여 실행 결과를 쓰시오.",
    ["class A {", "    A() { System.out.print('a'); }",
     "    A(int x) { this(); System.out.print('b'); }", "}",
     "class B extends A {", "    B() { super(1); System.out.print('c'); }", "}",
     "public class Main {", "    public static void main(String[] args) {",
     "        new B();", "    }", "}"],
    [{ label: "실행 결과", accept: ["abc"] }],
    "super(1) → A(int) → this() → A(): 'a' → 올라오며 A(int)의 'b' → B()의 'c'. 조상부터 출력.", "Java"),
  Q(13, 10, "SQL GROUP BY + HAVING",
    "score: (1,국어,80)(1,수학,90)(2,국어,70)(2,수학,60)(3,국어,95)(3,수학,85) — 컬럼은 sid, subj, pt. 결과 표를 채우시오.",
    ["SELECT sid, AVG(pt) AS avg_pt", "FROM score", "GROUP BY sid",
     "HAVING AVG(pt) >= 80", "ORDER BY sid;"],
    [
      { label: "1행 sid", accept: ["1"] },
      { label: "1행 avg_pt", accept: ["85.0", "85"] },
      { label: "2행 sid", accept: ["3"] },
      { label: "2행 avg_pt", accept: ["90.0", "90"] },
    ],
    "sid별 평균: 1번 85, 2번 65, 3번 90. HAVING으로 65인 2번 탈락. 평균은 소수 표기가 안전.", "SQL"),
  Q(13, 11, "SQL 작성 (DELETE)",
    "score 테이블에서 sid가 2인 학생의 모든 행을 삭제하는 SQL 쿼리를 쓰시오.",
    null,
    [{ label: "SQL", accept: ["DELETE FROM score WHERE sid = 2"], mode: "sql", ph: "쿼리 전체 입력" }],
    "조건 삭제는 DELETE FROM ~ WHERE. 숫자는 따옴표 없이. WHERE 누락 시 전체 삭제라 오답.", "SQL"),
  /* ── 14회: Day 8 복습 (숫자 자료형 · SQL 수정문) ── */
  Q(14, 1, "절대 경로 (순차 처리)",
    "현재 작업 디렉터리가 다음과 같을 때, 상대 경로가 가리키는 절대 경로를 쓰시오.",
    ["[작업폴더]", "/home/user/work", "", "[상대 경로]", '"./docs/../images/./icon"'],
    [{ label: "절대 경로", accept: ["/home/user/work/images/icon"] }],
    "왼쪽부터 순서대로: '.'무시 → docs 진입 → '..'로 docs 취소 → images 진입 → icon. 중간의 '..'는 직전 폴더를 취소한다.", "경로"),
  Q(14, 2, "Linux 명령어",
    "다음 각 기능에 해당하는 명령어를 보기에서 골라 쓰시오.",
    ["[보기]", "top  vi  cat  ls  pwd  echo", "ifconfig  chmod  rm  cp  cd  export"],
    [
      { label: "① 현재 작업 중인 디렉토리 경로 표시", accept: ["pwd"], mode: "ci" },
      { label: "② 터미널에서 텍스트 편집기 실행", accept: ["vi"], mode: "ci" },
    ],
    "pwd = Print Working Directory, vi는 리눅스 대표 편집기.", "Linux"),
  Q(14, 3, "Python 자료형 판정 (/ vs // vs %)",
    "다음 Python 프로그램에 대하여 실행 결과를 쓰시오. (출력 형식 그대로)",
    ["print(9 / 3, 9 // 4, 9 % 4)"],
    [{ label: "실행 결과", accept: ["3.0 2 1"] }],
    "'/'는 딱 떨어져도 float → 3.0. '//'와 '%'는 int끼리라 int → 2, 1. 쉼표는 공백 한 칸.", "Python"),
  Q(14, 4, "Python 전염 규칙",
    "다음 각 식의 실행 결과를 쓰시오.",
    ["① print(2 ** 5)", "② print(7 // 2.0)"],
    [
      { label: "①", accept: ["32"] },
      { label: "②", accept: ["3.0"] },
    ],
    "2**5는 둘 다 int라 32. 7//2.0은 몫이지만 2.0이 float이라 3.0으로 전염. '//'는 소수점을 버리는 것이지 int로 바꾸는 게 아니다.", "Python"),
  Q(14, 5, "Python 평균 계산",
    "다음 Python 프로그램에 대하여 실행 결과를 쓰시오.",
    ["nums = [1, 2, 3]", "print(sum(nums) / len(nums))"],
    [{ label: "실행 결과", accept: ["2.0"] }],
    "sum=6(int), len=3(int)이지만 6/3은 나눗셈이라 2.0. 평균 문제는 거의 항상 .0이 붙는다.", "Python"),
  Q(14, 6, "Java 나눗셈 (Python과 비교)",
    "다음 JAVA 프로그램에 대하여 실행 결과를 쓰시오.",
    ["public class Main {", "    public static void main(String[] args) {",
     "        int a = 9;", "        int b = 4;", "        System.out.print(a / b);",
     '        System.out.print(",");',
     "        System.out.print((double) a / b);", "    }", "}"],
    [{ label: "실행 결과", accept: ["2,2.25"] }],
    "int끼리 나눗셈은 몫만 → 2 (파이썬과 반대!). (double) 캐스팅 후에는 2.25. print는 이어 붙는다.", "Java"),
  Q(14, 7, "Java 형변환 (버림)",
    "다음 JAVA 프로그램에 대하여 실행 결과를 쓰시오.",
    ["public class Main {", "    public static void main(String[] args) {",
     "        double price = 12.9;", "        int n = (int) price;",
     "        System.out.print(n * 2);", "    }", "}"],
    [{ label: "실행 결과", accept: ["24"] }],
    "(int) 12.9는 반올림이 아니라 버림 → 12. 12×2 = 24. 반올림이었다면 26.", "Java"),
  Q(14, 8, "SQL UPDATE (계산식)",
    "book 테이블(id, title, price, stock)에서 stock이 0인 도서의 price를 기존 값의 2배로 변경하는 SQL 쿼리를 쓰시오.",
    null,
    [{ label: "SQL", accept: ["UPDATE book SET price = price * 2 WHERE stock = 0"], mode: "sql", ph: "쿼리 전체 입력" }],
    "price = price * 2는 '기존 값을 계산해서 다시 넣어라'는 대입. 등호는 '같다'가 아니다.", "SQL"),
  Q(14, 9, "SQL UPDATE (컬럼 2개)",
    "book 테이블에서 id가 2인 도서의 stock을 10, price를 30000으로 한 번에 변경하는 SQL 쿼리를 쓰시오.",
    null,
    [{ label: "SQL", accept: ["UPDATE book SET stock = 10, price = 30000 WHERE id = 2"], mode: "sql", ph: "쿼리 전체 입력" }],
    "SET에서 여러 컬럼은 쉼표(,)로 연결. AND는 WHERE에서 조건을 이을 때 쓴다.", "SQL"),
  Q(14, 10, "SQL INSERT",
    "book 테이블에 id가 4, title이 '알고리즘'인 행을 추가하는 SQL 쿼리를 쓰시오. (두 컬럼만 지정)",
    null,
    [{ label: "SQL", accept: ["INSERT INTO book (id, title) VALUES (4, '알고리즘')"], mode: "sql", ph: "쿼리 전체 입력" }],
    "컬럼 목록과 값 목록의 개수·순서가 1:1로 짝. 숫자는 따옴표 없이, 문자열은 작은따옴표.", "SQL"),
  Q(14, 11, "SQL DELETE 수행 결과",
    "book: (1,파이썬,20000,5)(2,자바,30000,10)(3,SQL,18000,0) — 컬럼은 id, title, price, stock. 쿼리 실행 후 남아 있는 행의 id를 순서대로 쓰시오.",
    ["DELETE FROM book WHERE stock < 5;"],
    [
      { label: "1행 id", accept: ["1"] },
      { label: "2행 id", accept: ["2"] },
    ],
    "stock이 5 미만인 행은 id 3(stock 0)뿐. 5는 5보다 작지 않으므로 id 1은 남는다. '<'는 미만, '<='는 이하.", "SQL"),
  /* ── 15회: Day 9 복습 (Java 자료형·형변환·키워드) ── */
  Q(15, 1, "절대 경로 (.. 두 번)",
    "현재 작업 디렉터리가 다음과 같을 때, 상대 경로가 가리키는 절대 경로를 쓰시오.",
    ["[작업폴더]", "/srv/web/public", "", "[상대 경로]", '"../assets/../css/main"'],
    [{ label: "절대 경로", accept: ["/srv/web/css/main"] }],
    "맨 앞 '..'는 public을, 중간 '..'는 방금 들어간 assets를 취소한다. 위치에 따라 취소 대상이 다르다.", "경로"),
  Q(15, 2, "Linux 권한 (644)",
    "소유자에게 읽기·쓰기(rw-), 그룹과 기타 사용자에게 읽기만(r--) 허용하는 chmod 숫자 모드를 쓰시오.",
    ["chmod ( ① ) data.txt"],
    [{ label: "①", accept: ["644"] }],
    "rw-=4+2=6, r--=4, r--=4 → 644. 755와 함께 가장 흔한 조합이라 통째로 외운다.", "Linux"),
  Q(15, 3, "Java 자료형 선택",
    "다음 각 값을 저장하기에 알맞은 자료형을 쓰시오.",
    ["① 정수 100을 저장할 변수의 자료형", "② 문자 하나 'A'를 저장할 변수의 자료형"],
    [
      { label: "①", accept: ["int"], mode: "ci" },
      { label: "②", accept: ["char"], mode: "ci" },
    ],
    "정수는 int, 문자 한 글자는 char(작은따옴표). 여러 글자 문자열은 String(큰따옴표), 소수는 double.", "Java"),
  Q(15, 4, "Java 형변환 (버림)",
    "다음 JAVA 프로그램에 대하여 실행 결과를 쓰시오.",
    ["public class Main {", "    public static void main(String[] args) {",
     "        double avg = 88.7;", "        int score = (int) avg;",
     "        System.out.print(score + 10);", "    }", "}"],
    [{ label: "실행 결과", accept: ["98"] }],
    "(int) 88.7 = 88 (버림). 88+10 = 98. 반올림(Math.round)이었다면 99.", "Java"),
  Q(15, 5, "Java 형변환 타이밍 (낚시)",
    "다음 JAVA 프로그램에 대하여 실행 결과를 쓰시오.",
    ["public class Main {", "    public static void main(String[] args) {",
     "        int total = 7;", "        int cnt = 2;",
     "        double avg = total / cnt;", "        System.out.print(avg);",
     "    }", "}"],
    [{ label: "실행 결과", accept: ["3.0"] }],
    "낚시! int끼리 나눗셈이 먼저 끝나 3이 되고, 그 3을 double에 담아 3.0. 3.5를 얻으려면 나누기 전에 (double) total / cnt로 변환해야 한다.", "Java"),
  Q(15, 6, "Java 키워드 (implements)",
    "다음 JAVA 프로그램이 정상 동작하도록 ( ① )에 들어갈 키워드를 한 단어로 쓰시오.",
    ["interface Movable {", "    void move();", "}", "",
     "class Car ( ① ) Movable {", "    public void move() {",
     '        System.out.print("주행");', "    }", "}"],
    [{ label: "①", accept: ["implements"] }],
    "부모가 interface → implements(약속을 직접 이행). class였다면 extends.", "Java"),
  Q(15, 7, "Java 키워드 (abstract)",
    "다음 JAVA 프로그램에서 ( ① )과 ( ② )에 공통으로 들어갈 키워드를 쓰시오.",
    ["( ① ) class Shape {", "    ( ② ) double area();", "}"],
    [
      { label: "①", accept: ["abstract"] },
      { label: "②", accept: ["abstract"] },
    ],
    "몸통 {} 없이 세미콜론으로 끝나는 메소드 = abstract 메소드. 이를 가진 클래스도 abstract여야 한다.", "Java"),
  Q(15, 8, "Java 키워드 (final)",
    "3번째 줄에서 컴파일 오류가 발생하도록 ( ① )에 들어갈 키워드를 한 단어로 쓰시오.",
    ["1  ( ① ) int MAX = 100;", "2", "3  MAX = 200;"],
    [{ label: "①", accept: ["final"] }],
    "final은 한 번 정하면 변경 불가 → 재대입 시 컴파일 오류. '상수', '변경할 수 없는'이 보이면 final.", "Java"),
  Q(15, 9, "Java static (공유 vs 개별)",
    "다음 JAVA 프로그램에 대하여 실행 결과를 쓰시오.",
    ["class Item {", "    static int cnt = 0;", "    int num;",
     "    Item() {", "        cnt++;", "        num = cnt;", "    }", "}",
     "public class Main {", "    public static void main(String[] args) {",
     "        Item a = new Item();", "        Item b = new Item();",
     "        Item c = new Item();",
     '        System.out.print(a.num + "," + c.num + "," + Item.cnt);',
     "    }", "}"],
    [{ label: "실행 결과", accept: ["1,3,3"] }],
    "static cnt는 공유되어 3까지 증가. num은 객체마다 따로이며 만들어진 시점 값으로 고정 → a.num=1, c.num=3, cnt=3.", "Java"),
  Q(15, 10, "SQL ALTER (컬럼 추가)",
    "member 테이블에 email이라는 VARCHAR(50)형 컬럼을 추가하는 SQL 쿼리를 쓰시오.",
    null,
    [{ label: "SQL", accept: ["ALTER TABLE member ADD email VARCHAR(50)"], mode: "sql", ph: "쿼리 전체 입력" }],
    "컬럼 추가는 ALTER TABLE ~ ADD 컬럼명 자료형. 추가할 때는 자료형이 반드시 필요하다.", "SQL"),
  Q(15, 11, "SQL UPDATE 수행 결과 (<>)",
    "t1: (A,100)(B,200)(C,300) — 컬럼은 c1, c2. 쿼리 실행 후 c2의 값을 순서대로 쓰시오.",
    ["UPDATE t1 SET c2 = c2 + 50 WHERE c1 <> 'B';"],
    [
      { label: "A의 c2", accept: ["150"] },
      { label: "B의 c2", accept: ["200"] },
      { label: "C의 c2", accept: ["350"] },
    ],
    "<>는 '같지 않다'(≠, != 와 동일). B가 아닌 A, C만 50이 더해지고 B는 그대로.", "SQL"),
];

const EXAM_SEC = 90 * 60;

/* ───────── 풀이 기록 (브라우저 localStorage) ───────── */
const HKEY = "pgsa_cbt_history_v1";
const emptyHist = { attempts: [], wrong: {}, solved: {} };
const loadHist = () => {
  try { return { ...emptyHist, ...JSON.parse(localStorage.getItem(HKEY) || "{}") }; }
  catch { return { ...emptyHist }; }
};
const saveHist = (h) => { try { localStorage.setItem(HKEY, JSON.stringify(h)); } catch {} };
const qid = (q) => `${q.set}-${q.no}`;
const findQ = (id) => QUESTIONS.find((q) => qid(q) === id);

/* ───────── 컴포넌트 ───────── */
export default function CBT() {
  const [phase, setPhase] = useState("home"); // home | exam | result
  const [qs, setQs] = useState([]);
  const [cur, setCur] = useState(0);
  const [ans, setAns] = useState({}); // key: qIndex-fieldIndex
  const [left, setLeft] = useState(EXAM_SEC);
  const [setName, setSetName] = useState("");
  const [hist, setHist] = useState(loadHist);
  const timerRef = useRef(null);
  const savedRef = useRef(false);

  /* 결과 진입 시 1회만 기록 저장 */
  useEffect(() => {
    if (phase !== "result" || savedRef.current || qs.length === 0) return;
    savedRef.current = true;
    let correct = 0;
    const wrongIds = [];
    qs.forEach((q, qi) => {
      const ok = q.fields.every((f, fi) => gradeField(ans[`${qi}-${fi}`] || "", f) === "correct");
      if (ok) correct++; else wrongIds.push(qid(q));
    });
    const h = loadHist();
    h.attempts = [
      { ts: Date.now(), setName, correct, total: qs.length, wrongIds },
      ...h.attempts,
    ].slice(0, 50);
    qs.forEach((q) => { h.solved[qid(q)] = (h.solved[qid(q)] || 0) + 1; });
    wrongIds.forEach((id) => { h.wrong[id] = (h.wrong[id] || 0) + 1; });
    saveHist(h); setHist(h);
  }, [phase]);

  useEffect(() => {
    if (phase !== "exam") return;
    timerRef.current = setInterval(() => {
      setLeft((t) => {
        if (t <= 1) { clearInterval(timerRef.current); setPhase("result"); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [phase]);

  const SET_NAMES = {
    0: "통합 실전 (전체)", 1: "모의고사 1회", 2: "모의고사 2회",
    3: "3회 · 기초 워밍업", 4: "4회 · 심화·낚시 대비",
    5: "5회 · Python·Java 문법 드릴", 6: "6회 · Linux·SQL 드릴",
    7: "Day 1 복습 · 오늘 배운 것만",
    8: "Day 2 복습 · 재귀·트리·스택",
    9: "Day 3 복습 · Java 객체지향",
    10: "Day 4 복습 · SQL 집중",
    11: "Day 5 복습 · 오류 찾기·자료형",
    12: "Day 6 복습 · OS·네트워크·Linux 심화",
    13: "Day 7 · 실전 종합 모의",
    14: "Day 8 복습 · 숫자 자료형·SQL 수정문",
    15: "Day 9 복습 · Java 자료형·키워드",
  };
  const start = (set) => {
    const list = set === 0 ? QUESTIONS : QUESTIONS.filter((q) => q.set === set);
    setQs(list); setAns({}); setCur(0); setLeft(EXAM_SEC);
    setSetName(SET_NAMES[set]); savedRef.current = false;
    setPhase("exam");
  };
  const startCat = (cat) => {
    const list = QUESTIONS.filter((q) => getCat(q) === cat);
    setQs(list); setAns({}); setCur(0); setLeft(EXAM_SEC);
    setSetName(`유형 드릴 · ${cat}`); savedRef.current = false;
    setPhase("exam");
  };
  const startWrongNote = () => {
    const list = Object.entries(hist.wrong)
      .filter(([, n]) => n > 0)
      .sort((a, b) => b[1] - a[1])
      .map(([id]) => findQ(id))
      .filter(Boolean);
    if (!list.length) return;
    setQs(list); setAns({}); setCur(0); setLeft(EXAM_SEC);
    setSetName("오답노트 (많이 틀린 순)"); savedRef.current = false;
    setPhase("exam");
  };
  const resetHist = () => {
    if (!window.confirm("모든 풀이 기록을 삭제할까요?")) return;
    saveHist({ ...emptyHist }); setHist({ ...emptyHist });
  };
  const retryWrong = () => {
    const wrong = qs.filter((q, qi) =>
      q.fields.some((f, fi) => gradeField(ans[`${qi}-${fi}`] || "", f) !== "correct"));
    if (!wrong.length) return;
    setQs(wrong); setAns({}); setCur(0); setLeft(EXAM_SEC);
    setSetName("오답 다시 풀기"); savedRef.current = false; setPhase("exam");
  };

  const answeredCount = (qi) =>
    qs[qi].fields.filter((_, fi) => (ans[`${qi}-${fi}`] || "").trim()).length;
  const isDone = (qi) => answeredCount(qi) === qs[qi].fields.length;

  const mmss = `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;

  /* ── 홈 ── */
  if (phase === "home") return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4" style={{ fontFamily: "'Malgun Gothic', sans-serif" }}>
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="bg-slate-800 text-white px-6 py-5">
          <div className="text-xs tracking-widest text-slate-400">국가기술자격 실기 CBT 연습</div>
          <h1 className="text-2xl font-bold mt-1">프로그래밍기능사</h1>
          <div className="text-slate-300 text-sm mt-1">프로그래밍 기초 · 90분 · 답안 직접 입력형</div>
        </div>
        <div className="p-6 space-y-3">
          {[{ s: 7, t: "Day 1 복습", d: "11문항 · 인덱스·연산자·출력·경로", tag: "📌 Day 1" },
            { s: 8, t: "Day 2 복습", d: "11문항 · 재귀·트리 3종 순회·스택/큐", tag: "📌 Day 2" },
            { s: 9, t: "Day 3 복습", d: "11문항 · 생성자·equals·오버라이딩·static", tag: "📌 Day 3" },
            { s: 10, t: "Day 4 복습", d: "11문항 · GROUP BY·HAVING·JOIN·DML", tag: "📌 Day 4" },
            { s: 11, t: "Day 5 복습", d: "11문항 · 오류 4종·문자열/리스트 메소드", tag: "📌 Day 5" },
            { s: 12, t: "Day 6 복습", d: "11문항 · chmod 문자→숫자·OS·네트워크·진법", tag: "📌 Day 6" },
            { s: 14, t: "Day 8 복습", d: "11문항 · int/float 판정·UPDATE/INSERT", tag: "📌 Day 8" },
            { s: 15, t: "Day 9 복습", d: "11문항 · 자료형·형변환·키워드", tag: "📌 Day 9" },
            { s: 13, t: "Day 7 실전 종합", d: "11문항 · 전 영역 · 90분 타이머로 도전", tag: "🎯 실전" },
            { s: 3, t: "3회 · 기초 워밍업", d: "11문항 · 쉬움 — 여기서 시작 추천", tag: "★ 입문" },
            { s: 1, t: "모의고사 1회", d: "11문항 · 예시문제 동형 · 표준" },
            { s: 2, t: "모의고사 2회", d: "11문항 · 변형 · 표준" },
            { s: 5, t: "5회 · Python·Java 문법 드릴", d: "슬라이싱·연산자·증감·switch·형변환" },
            { s: 6, t: "6회 · Linux·SQL 드릴", d: "chmod 755·리다이렉션·INSERT/UPDATE·HAVING" },
            { s: 4, t: "4회 · 심화·낚시 대비", d: "11문항 · 26년 1회 실전 경향 반영", tag: "🔥" },
            { s: 0, t: "통합 실전", d: "165문항 연속 풀이" }].map((o) => (
            <button key={o.s} onClick={() => start(o.s)}
              className="w-full flex items-center justify-between rounded-xl border-2 border-slate-200 px-5 py-4 text-left hover:border-blue-600 hover:bg-blue-50 transition-colors">
              <div>
                <div className="font-bold text-slate-800">
                  {o.t}
                  {o.tag && <span className="ml-2 text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">{o.tag}</span>}
                </div>
                <div className="text-sm text-slate-500">{o.d}</div>
              </div>
              <span className="text-blue-600 font-bold">시작 →</span>
            </button>
          ))}
          <div className="pt-2">
            <div className="text-xs font-bold text-slate-500 mb-2">유형만 골라 집중 연습</div>
            <div className="flex flex-wrap gap-2">
              {CATS.map((c) => (
                <button key={c} onClick={() => startCat(c)}
                  className="px-4 py-1.5 rounded-full border-2 border-slate-300 text-sm font-bold text-slate-700 hover:border-blue-600 hover:text-blue-700 hover:bg-blue-50 transition-colors">
                  {c}
                </button>
              ))}
            </div>
          </div>
          {(() => {
            const wrongList = Object.entries(hist.wrong).filter(([, n]) => n > 0);
            const atts = hist.attempts;
            const avg = atts.length
              ? Math.round(atts.reduce((s, a) => s + a.correct / a.total, 0) / atts.length * 100)
              : null;
            return (
              <div className="pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-xs font-bold text-slate-500">나의 풀이 기록</div>
                  {atts.length > 0 && (
                    <button onClick={resetHist} className="text-xs text-slate-400 hover:text-red-500">기록 초기화</button>
                  )}
                </div>
                {atts.length === 0 ? (
                  <div className="text-sm text-slate-400">아직 기록이 없습니다. 시험을 제출하면 자동으로 저장됩니다.</div>
                ) : (
                  <>
                    <div className="grid grid-cols-3 gap-2 text-center mb-3">
                      <div className="bg-slate-50 rounded-lg py-2">
                        <div className="text-lg font-extrabold text-slate-800">{atts.length}</div>
                        <div className="text-xs text-slate-500">응시 횟수</div>
                      </div>
                      <div className="bg-slate-50 rounded-lg py-2">
                        <div className="text-lg font-extrabold text-blue-700">{avg}%</div>
                        <div className="text-xs text-slate-500">평균 정답률</div>
                      </div>
                      <div className="bg-slate-50 rounded-lg py-2">
                        <div className="text-lg font-extrabold text-red-600">{wrongList.length}</div>
                        <div className="text-xs text-slate-500">오답노트 문항</div>
                      </div>
                    </div>
                    <button onClick={startWrongNote} disabled={!wrongList.length}
                      className="w-full py-2.5 rounded-xl bg-red-600 text-white font-bold hover:bg-red-500 disabled:opacity-40 mb-3">
                      📕 오답노트 풀기 ({wrongList.length}문항 · 많이 틀린 순)
                    </button>
                    <div className="space-y-1.5">
                      {atts.slice(0, 5).map((a, i) => (
                        <div key={i} className="flex items-center justify-between text-sm bg-slate-50 rounded-lg px-3 py-2">
                          <div className="text-slate-600 truncate mr-2">
                            <span className="text-xs text-slate-400 mr-2">
                              {new Date(a.ts).toLocaleDateString("ko-KR", { month: "numeric", day: "numeric" })}
                            </span>
                            {a.setName}
                          </div>
                          <div className={`font-bold shrink-0 ${a.correct / a.total >= 0.6 ? "text-green-700" : "text-red-600"}`}>
                            {a.correct}/{a.total}
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            );
          })()}
          <div className="text-xs text-slate-500 leading-relaxed pt-2 border-t border-slate-100">
            채점 안내: 출력 결과는 실제 시험처럼 <b>글자 단위로 엄격</b>하게 채점됩니다.
            내용은 맞지만 표기(끝 문자·대소문자 등)가 다르면 <span className="text-amber-600 font-bold">표기 주의</span>로 별도 표시됩니다.
            SQL은 대소문자·세미콜론을 유연하게 처리합니다.
          </div>
        </div>
      </div>
    </div>
  );

  /* ── 결과 ── */
  if (phase === "result") {
    let correct = 0, near = 0;
    const detail = qs.map((q, qi) => {
      const fr = q.fields.map((f, fi) => ({
        f, user: ans[`${qi}-${fi}`] || "", r: gradeField(ans[`${qi}-${fi}`] || "", f),
      }));
      const ok = fr.every((x) => x.r === "correct");
      if (ok) correct++;
      else if (fr.some((x) => x.r === "near")) near++;
      return { q, fr, ok };
    });
    return (
      <div className="min-h-screen bg-slate-100 p-4" style={{ fontFamily: "'Malgun Gothic', sans-serif" }}>
        <div className="max-w-3xl mx-auto space-y-4">
          <div className="bg-white rounded-2xl shadow p-6 text-center">
            <div className="text-sm text-slate-500">{setName} 채점 결과</div>
            <div className="text-5xl font-extrabold mt-2 text-slate-800">
              {correct}<span className="text-2xl text-slate-400"> / {qs.length}</span>
            </div>
            <div className="mt-2 text-sm">
              <span className="text-green-700 font-bold">정답 {correct}</span>
              <span className="mx-2 text-slate-300">|</span>
              <span className="text-red-600 font-bold">오답 {qs.length - correct}</span>
              {near > 0 && <>
                <span className="mx-2 text-slate-300">|</span>
                <span className="text-amber-600 font-bold">표기 주의 {near}</span>
              </>}
            </div>
            <div className="flex gap-2 justify-center mt-4 flex-wrap">
              <button onClick={() => setPhase("home")}
                className="px-5 py-2 rounded-lg bg-slate-800 text-white font-bold hover:bg-slate-700">처음으로</button>
              {correct < qs.length && (
                <button onClick={retryWrong}
                  className="px-5 py-2 rounded-lg bg-red-600 text-white font-bold hover:bg-red-500">오답만 다시 풀기</button>
              )}
            </div>
          </div>
          {detail.map(({ q, fr, ok }, i) => (
            <div key={i} className={`bg-white rounded-2xl shadow p-5 border-l-8 ${ok ? "border-green-600" : "border-red-500"}`}>
              <div className="flex items-center justify-between">
                <div className="font-bold text-slate-800">{q.set}회 {q.no}번 · {q.title}</div>
                <span className={`text-sm font-bold px-3 py-1 rounded-full ${ok ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>
                  {ok ? "정답" : "오답"}
                </span>
              </div>
              <div className="mt-3 space-y-2">
                {fr.map(({ f, user, r }, fi) => (
                  <div key={fi} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm">
                    <span className="text-slate-500 min-w-28">{f.label}</span>
                    <span className={`font-mono font-bold ${r === "correct" ? "text-green-700" : r === "near" ? "text-amber-600" : "text-red-600"}`}>
                      {user || "(미입력)"}
                    </span>
                    {r !== "correct" && (
                      <span className="text-slate-600">→ 정답: <b className="font-mono text-slate-900">{f.accept[0]}</b></span>
                    )}
                    {r === "near" && (
                      <span className="text-amber-600 text-xs font-bold">내용은 맞음 — 표기까지 정확히! (실전은 오답)</span>
                    )}
                  </div>
                ))}
              </div>
              <div className="mt-3 text-sm text-slate-700 bg-slate-50 rounded-lg p-3 leading-relaxed">
                💡 {q.expl}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  /* ── 시험 ── */
  const q = qs[cur];
  return (
    <div className="min-h-screen bg-slate-100 flex flex-col" style={{ fontFamily: "'Malgun Gothic', sans-serif" }}>
      <header className="bg-slate-800 text-white px-4 py-3 flex items-center justify-between sticky top-0 z-10">
        <div className="text-sm">
          <span className="font-bold">프로그래밍기능사 실기</span>
          <span className="text-slate-400 ml-2 hidden sm:inline">{setName}</span>
        </div>
        <div className={`font-mono text-lg font-bold px-3 py-1 rounded-lg ${left < 300 ? "bg-red-600" : "bg-slate-700"}`}>
          ⏱ {mmss}
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto p-4 pb-40">
        <div className="bg-white rounded-2xl shadow p-5">
          <div className="flex items-baseline justify-between">
            <div className="text-blue-700 font-bold">{q.no}번 <span className="text-slate-400 font-normal text-sm">/ {q.set}회</span></div>
            <div className="text-xs text-slate-400">{cur + 1} / {qs.length} 문항</div>
          </div>
          <h2 className="font-bold text-slate-800 mt-1">{q.title}</h2>
          <p className="text-slate-700 text-sm mt-2 leading-relaxed">{q.prompt}</p>
          {q.code && (
            <pre className="mt-3 bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs leading-relaxed overflow-x-auto font-mono text-slate-800">
              {q.code.join("\n")}
            </pre>
          )}
          <div className="mt-4 space-y-3">
            {q.fields.map((f, fi) => (
              <label key={fi} className="block">
                <span className="text-sm font-bold text-slate-700">{f.label}</span>
                <input
                  value={ans[`${cur}-${fi}`] || ""}
                  onChange={(e) => setAns({ ...ans, [`${cur}-${fi}`]: e.target.value })}
                  placeholder={f.ph || "답안 입력"}
                  className="mt-1 w-full rounded-lg border-2 border-slate-300 px-3 py-2 font-mono text-sm focus:border-blue-600 focus:outline-none"
                  autoComplete="off" spellCheck={false}
                />
              </label>
            ))}
          </div>
        </div>
      </main>

      <footer className="fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 shadow-lg">
        <div className="max-w-3xl mx-auto p-3">
          <div className="flex flex-wrap gap-1.5 justify-center mb-3">
            {qs.map((_, i) => (
              <button key={i} onClick={() => setCur(i)}
                className={`w-8 h-8 rounded-md text-xs font-bold border-2 transition-colors
                  ${i === cur ? "border-blue-700 ring-2 ring-blue-200" : "border-transparent"}
                  ${isDone(i) ? "bg-blue-600 text-white" : answeredCount(i) > 0 ? "bg-blue-200 text-blue-900" : "bg-slate-200 text-slate-500"}`}>
                {i + 1}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button onClick={() => setCur(Math.max(0, cur - 1))} disabled={cur === 0}
              className="flex-1 py-2.5 rounded-lg border-2 border-slate-300 font-bold text-slate-600 disabled:opacity-40">← 이전</button>
            {cur < qs.length - 1 ? (
              <button onClick={() => setCur(cur + 1)}
                className="flex-1 py-2.5 rounded-lg bg-blue-600 text-white font-bold hover:bg-blue-500">다음 →</button>
            ) : (
              <button onClick={() => { clearInterval(timerRef.current); setPhase("result"); }}
                className="flex-1 py-2.5 rounded-lg bg-red-600 text-white font-bold hover:bg-red-500">제출하기</button>
            )}
            {cur < qs.length - 1 && (
              <button onClick={() => { clearInterval(timerRef.current); setPhase("result"); }}
                className="px-4 py-2.5 rounded-lg border-2 border-red-500 text-red-600 font-bold text-sm">제출</button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
