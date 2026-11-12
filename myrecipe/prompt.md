레시피 테이블과 카테고리 테이블을 연결해줘

- 레시피 테이블에 category_id 컬럼을 추가해줘
- category_id 컬럼은 선택적 컬럼으로 설정해줘
- category_id 컬럼이 category 테이블의 id 컬럼을 참조하도록 외래키로 설정해줘
- category 테이블의 데이터 삭제시 연결된 recipe 테이블의 category_id 를 비워줘